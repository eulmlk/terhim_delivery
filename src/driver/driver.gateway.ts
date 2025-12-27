import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WsResponse,
  WebSocketServer,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { DriverService } from './driver.service';
import { NotFoundException } from '@nestjs/common';
import { JwtService } from 'src/jwt/jwt.service';

@WebSocketGateway(8080)
export class DriverGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: any; // This gives us access to the server for broadcasting

  private drivers: { [key: string]: Socket } = {}; // Mapping of driver connections
  private clients: { [driverId: string]: Set<Socket> } = {}; // Mapping of driver IDs to clients subscribed

  constructor(
    private readonly driverService: DriverService,
    private readonly jwtService: JwtService,
  ) {}

  // Handle new connection and authenticate the driver/client
  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.query.token.toString();
      const payload = this.jwtService.validateToken(token, 'access');

      const userId = payload.userId;
      const user = await this.driverService.getUserById(userId); // Generic getUserById to get both drivers and clients

      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (user.role === 'driver') {
        // Assign driver to a connection
        client.data.user = user;
        this.drivers[client.id] = client;
        console.log(`Driver with id ${userId} connected`);
      } else if (user.role === 'client') {
        // Assign client to a connection
        client.data.user = user;
        console.log(`Client with id ${userId} connected`);
      } else {
        client.disconnect();
        return;
      }
    } catch (error) {
      console.log('Invalid token');
      client.disconnect();
    }
  }

  // Handle disconnect
  async handleDisconnect(client: Socket) {
    console.log(`User ${client.id} disconnected`);

    // Remove driver or client from their respective maps
    if (client.data.user.role === 'driver') {
      delete this.drivers[client.id];
    } else if (client.data.user.role === 'client') {
      // Remove client from subscribed list for all drivers
      for (const driverId in this.clients) {
        this.clients[driverId].delete(client);
      }
    }
  }

  // Listen for location updates from drivers
  @SubscribeMessage('update-location')
  async handleLocationUpdate(
    @MessageBody() locationData: { latitude: number; longitude: number },
    @ConnectedSocket() client: Socket,
  ): Promise<WsResponse<any>> {
    const driverId = client.data.user.userId;

    // Ensure the driver is valid
    if (!driverId) {
      throw new NotFoundException('Driver not authenticated');
    }

    // Update driver's location in the service/database
    await this.driverService.updateLocation(locationData, driverId);

    // Broadcast the updated location to all clients subscribed to this driver
    if (this.clients[driverId]) {
      this.clients[driverId].forEach((subscribedClient) => {
        subscribedClient.emit('location-updated', {
          driverId,
          location: locationData,
        });
      });
    }

    return { event: 'location-updated', data: locationData };
  }

  // Listen for clients subscribing to a specific driver's location
  @SubscribeMessage('subscribe-location')
  async handleClientSubscription(
    @MessageBody() driverId: string,
    @ConnectedSocket() client: Socket,
  ) {
    const clientId = client.data.user.userId;

    // Ensure the client is valid
    if (!clientId) {
      throw new NotFoundException('Client not authenticated');
    }

    // If the driver exists, subscribe the client to updates for that driver
    if (!this.clients[driverId]) {
      this.clients[driverId] = new Set<Socket>();
    }

    this.clients[driverId].add(client);
    console.log(
      `Client ${clientId} subscribed to driver ${driverId}'s location`,
    );
  }
}
