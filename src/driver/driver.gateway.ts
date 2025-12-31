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
import { NotFoundException, UseGuards } from '@nestjs/common';
import { JwtService } from 'src/jwt/jwt.service';
import { Roles } from 'src/jwt/role.decorator';
import { WebSocketAuthGuard } from 'src/jwt/websocket.guard';
import { SocketRolesGuard } from 'src/jwt/socketRole.guard';

@WebSocketGateway()
export class DriverGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: any; // This gives us access to the server for broadcasting

  private _drivers: { [key: string]: Socket } = {}; // Mapping of driver connections
  private _clients: { [driverId: string]: Set<Socket> } = {}; // Mapping of driver IDs to clients subscribed

  constructor(
    private readonly driverService: DriverService,
    private readonly jwtService: JwtService,
  ) {}

  public get clients(): { [driverId: string]: Set<Socket> } {
    return this._clients;
  }

  public get drivers(): { [key: string]: Socket } {
    return this._drivers;
  }

  // Handle new connection and authenticate the driver/client
  async handleConnection(client: Socket) {
    console.log('New connection:', client.id);
    try {
      const token = client.handshake.query.token?.toString();
      if (!token) {
        throw new Error('Authentication token not provided');
      }

      const payload = this.jwtService.validateToken(token, 'access');

      const userId = payload.id;
      const user = await this.driverService.getUserById(userId); // Generic getUserById to get both drivers and clients

      if (!user) {
        throw new Error('User not found');
      }

      client.data.user = user;

      if (user.role === 'driver') {
        this.drivers[client.id] = client;
        console.log(`Driver with id ${userId} connected`);
      } else if (user.role === 'client') {
        console.log(`Client with id ${userId} connected`);
      } else {
        throw new Error('Invalid user role');
      }
    } catch (error) {
      client.emit('error', { message: error.message });
      console.log(`Error: ${error.message}`);
      client.disconnect();
    }
  }

  // Handle disconnect
  async handleDisconnect(client: Socket) {
    if (this.drivers[client.id]) {
      delete this.drivers[client.id];
    } else {
      for (const driverId in this.clients) {
        this.clients[driverId].delete(client);
      }
    }

    console.log('Disconnected:', client.id);
  }

  // Listen for location updates from drivers
  @SubscribeMessage('update-location')
  @UseGuards(WebSocketAuthGuard, new SocketRolesGuard('driver')) // Ensure only authenticated drivers can access this handler
  @Roles('driver') // Ensure only drivers can access this handler
  async handleLocationUpdate(
    @MessageBody() locationData: { latitude: number; longitude: number },
    @ConnectedSocket() client: Socket,
  ): Promise<WsResponse<any>> {
    const driverId = client.data.user.id;

    console.log('Driver ID:', driverId);
    if (!driverId) {
      throw new NotFoundException('Driver not authenticated');
    }

    console.log(`Driver ${driverId} updated location:`, locationData);
    await this.driverService.updateLocation(locationData, driverId);

    console.log('Broadcasting location update');
    if (this.clients[driverId]) {
      console.log('Clients subscribed:', this.clients[driverId].size);
      this.clients[driverId].forEach((subscribedClient) => {
        console.log('Emitting to client:', subscribedClient.id);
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
  @UseGuards(WebSocketAuthGuard, new SocketRolesGuard('client')) // Ensure only authenticated clients can access this handler
  @Roles('client') // Ensure only clients can access this handler
  async handleClientSubscription(
    @MessageBody() driverId: string,
    @ConnectedSocket() client: Socket,
  ) {
    const clientId = client.data.user.id;

    console.log('Client ID:', clientId);
    if (!clientId) {
      throw new NotFoundException('Client not authenticated');
    }

    console.log(
      `Client ${clientId} subscribed to driver ${driverId}'s location`,
    );
    if (!this.clients[driverId]) {
      this.clients[driverId] = new Set<Socket>();
    }

    console.log('Adding client to driver:', driverId);
    this.clients[driverId].add(client);
    console.log(
      `Client ${clientId} subscribed to driver ${driverId}'s location`,
    );
  }

  @SubscribeMessage('subscribe-pending-orders')
  @UseGuards(WebSocketAuthGuard, new SocketRolesGuard('driver')) // Ensure only authenticated drivers can subscribe
  @Roles('driver') // Ensure only drivers can access this handler
  async handlePendingOrderSubscription(@ConnectedSocket() client: Socket) {
    const driverId = client.data.user.id;

    console.log(`Driver ${driverId} subscribed to pending orders`);

    if (!this.clients['pending-orders']) {
      this.clients['pending-orders'] = new Set<Socket>();
    }

    this.clients['pending-orders'].add(client);

    client.emit('subscribed-pending-orders', {
      message: 'Subscribed to pending orders',
    });
  }

  public broadcastPendingOrderUpdate(order: any) {
    console.log('Broadcasting pending order update:', order);

    if (this.clients['pending-orders']) {
      this.clients['pending-orders'].forEach((subscribedDriver) => {
        subscribedDriver.emit('pending-order-updated', order);
      });
    }
  }
}
