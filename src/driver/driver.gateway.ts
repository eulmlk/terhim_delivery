import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WsResponse,
  WebSocketServer,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { DriverService } from './driver.service';
import { UseGuards } from '@nestjs/common';
import { JwtService } from 'src/jwt/jwt.service';
import { Roles } from 'src/jwt/role.decorator';
import { WebSocketAuthGuard } from 'src/jwt/websocket.guard';
import { SocketRolesGuard } from 'src/jwt/socketRole.guard';
import { BaseGateway } from 'src/common/base-gateway';
import { RedisService } from 'src/redis/redis.service';
import { Order } from 'src/domain/order.entity';
import { UpdateStatusDto } from './dto/update-status.dto';
import { UpdateStatusWebsocketDto } from './dto/update-status.websocket.dto';

@WebSocketGateway()
export class DriverGateway extends BaseGateway {
  @WebSocketServer() server: any; // This gives us access to the server for broadcasting

  constructor(
    protected readonly driverService: DriverService,
    protected readonly jwtService: JwtService,
    protected readonly redisService: RedisService,
  ) {
    super(driverService, jwtService, redisService);
  }

  // Inside DriverGateway
  @SubscribeMessage('update-location')
  @UseGuards(WebSocketAuthGuard, new SocketRolesGuard('driver'))
  @Roles('driver')
  async handleLocationUpdate(
    @MessageBody() locationData: { latitude: number; longitude: number },
    @ConnectedSocket() client: Socket,
  ): Promise<WsResponse<any>> {
    try {
      const driverId = client.data.user.id;

      // Call service method to update location
      await this.driverService.updateLocation(locationData, driverId);

      // Broadcast the location to the clients
      this.broadcastDriverLocation(driverId, locationData);

      return {
        event: 'response',
        data: {
          success: true,
          message: 'Location updated successfully',
          data: locationData,
        },
      };
    } catch (error) {
      return { event: 'response', data: { message: error.message } };
    }
  }

  // Broadcast the driver's location to subscribed clients
  private async broadcastDriverLocation(
    driverId: string,
    locationData: { latitude: number; longitude: number },
  ) {
    const key = `subscribed-clients-${driverId}`;
    if (!this.redisService.exists(driverId) || !this.redisService.exists(key)) {
      return;
    }

    const subscribedClients = await this.redisService.getSet(key);
    subscribedClients.forEach(async (subscribedClient: string) => {
      const clientId = await this.redisService.get(subscribedClient);

      this.server.to(clientId).emit('location-updated', {
        success: true,
        message: 'Driver location updated',
        data: { driverId, location: locationData },
      });
    });
  }

  @SubscribeMessage('pending-orders')
  @UseGuards(WebSocketAuthGuard, new SocketRolesGuard('driver')) // Ensure only authenticated drivers can subscribe
  @Roles('driver') // Ensure only drivers can access this handler
  async handlePendingOrderSubscription(@ConnectedSocket() client: Socket) {
    const driverId = client.data.user.id;

    console.log(`Driver ${driverId} subscribed to pending orders`);

    this.redisService.addToSet('pending-orders', driverId);

    client.emit('response', {
      success: true,
      message: 'Subscribed to pending orders',
      data: await this.driverService.getPendingOrders(),
    });
  }

  @SubscribeMessage('update-order-status')
  @UseGuards(WebSocketAuthGuard, new SocketRolesGuard('driver'))
  @Roles('driver')
  async handleOrderStatusUpdate(
    @MessageBody()
    orderData: UpdateStatusWebsocketDto,
    @ConnectedSocket() client: Socket,
  ): Promise<WsResponse<any>> {
    try {
      const driverId = client.data.user.id;

      if (!driverId) {
        throw new Error('Driver not authenticated');
      }

      // Call service method to update order status
      const order = await this.driverService.updateOrderStatus(
        orderData.orderId,
        orderData.status,
        driverId,
      );

      // Notify the client who made the order
      const clientId = await this.redisService.get(order.user.id); // Fetch client socket ID from Redis
      if (clientId) {
        this.server.to(clientId).emit('order-status-update', {
          success: true,
          message: 'Order status updated',
          data: order,
        });
      } else {
        console.warn(
          `Client with ID ${order.user.id} is not connected. Could not send status update.`,
        );
      }

      // Broadcast the updated order to subscribed clients
      await this.broadcastOrderUpdate(order);

      return {
        event: 'response',
        data: {
          success: true,
          message: 'Order status updated successfully',
          data: order,
        },
      };
    } catch (error) {
      return {
        event: 'response',
        data: {
          success: false,
          message: error.message,
        },
      };
    }
  }

  async broadcastOrderUpdate(order: Order) {
    console.log('Broadcasting pending order update:', order);

    const driverIds = await this.redisService.getSet('pending-orders');

    driverIds.forEach(async (driverId) => {
      const socketId = await this.redisService.get(driverId);
      this.server.to(socketId).emit('order-update', order);
    });
  }
}
