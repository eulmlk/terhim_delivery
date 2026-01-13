import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketServer,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { DriverService } from 'src/driver/driver.service';
import { JwtService } from 'src/jwt/jwt.service';
import { RedisService } from 'src/redis/redis.service';

export class BaseGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: any;
  timeout = 86400; // 24 hours

  constructor(
    protected readonly driverService: DriverService,
    protected readonly jwtService: JwtService,
    protected readonly redisService: RedisService, // Inject Redis service
  ) {}

  // Common handleConnection logic
  async handleConnection(client: Socket) {
    console.log('New connection:', client.id);
    try {
      // Extract the Authorization header
      const authHeader = client.handshake.headers['authorization'];
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new Error('Authorization token not provided or invalid');
      }

      // Extract the token from the Authorization header
      const token = authHeader.split(' ')[1]; // Remove "Bearer " prefix
      if (!token) {
        throw new Error('Token not found in Authorization header');
      }

      // Validate the token
      const payload = this.jwtService.validateToken(token, 'access');
      const userId = payload.id;

      // Fetch user details
      const user = await this.driverService.getUserById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Attach user data to the socket object
      client.data.user = user;

      // Store the socket ID in Redis based on the user's role
      if (user.role === 'driver') {
        await this.redisService.set(userId, client.id, this.timeout);
        console.log(`Driver with id ${userId} connected`);
      } else if (user.role === 'client') {
        await this.redisService.set(userId, client.id, this.timeout);
        console.log(`Client with id ${userId} connected`);
      } else {
        throw new Error('Invalid user role');
      }
    } catch (error) {
      // Handle authentication errors
      client.emit('response', {
        success: false,
        message: error.message,
      });
      console.log(`Error: ${error.message}`);
      client.disconnect();
    }
  }

  // Common handleDisconnect logic
  async handleDisconnect(client: Socket) {
    try {
      const user = client.data.user;
      if (!user) {
        return;
      }

      if (user.role === 'driver') {
        // Remove driver socket from Redis
        await this.redisService.delete(client.id);
      } else if (user.role === 'client') {
        // Remove client socket from Redis
        await this.redisService.delete(client.id);
      }

      console.log('Disconnected:', client.id);
    } catch (error) {
      console.error(`Error during disconnection: ${error.message}`);
    }
  }
}
