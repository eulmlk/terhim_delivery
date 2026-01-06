import { UseGuards } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsResponse,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { BaseGateway } from 'src/common/base-gateway';
import { DriverService } from 'src/driver/driver.service';
import { JwtService } from 'src/jwt/jwt.service';
import { Roles } from 'src/jwt/role.decorator';
import { SocketRolesGuard } from 'src/jwt/socketRole.guard';
import { WebSocketAuthGuard } from 'src/jwt/websocket.guard';
import { RedisService } from 'src/redis/redis.service';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { Order } from 'src/domain/order.entity';
import { UpdateOrderDto } from './dto/update-order.dto';
import { UpdateOrderSocketDto } from './dto/update-order.socket.dto';

@WebSocketGateway()
export class OrderGateway extends BaseGateway {
  @WebSocketServer() server: any; // This gives us access to the server for broadcasting

  constructor(
    protected readonly driverService: DriverService,
    protected readonly jwtService: JwtService,
    protected readonly redisService: RedisService,
    private readonly orderService: OrderService,
  ) {
    super(driverService, jwtService, redisService);
  }

  // Listen for clients subscribing to a specific driver's location
  @SubscribeMessage('subscribe-location')
  @UseGuards(WebSocketAuthGuard, new SocketRolesGuard('client')) // Ensure only authenticated clients can access this handler
  @Roles('client') // Ensure only clients can access this handler
  async handleClientSubscription(
    @MessageBody() driverDto: { id: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const clientId = client.data.user.id;

      console.log('Client ID:', clientId);
      if (!clientId) {
        throw new Error('Client not authenticated');
      }

      const driverId = driverDto.id;
      const driver = await this.driverService.getUserById(driverId);
      if (!driver || driver.role !== 'driver') {
        throw new Error('Driver not found');
      }

      console.log(
        `Client ${clientId} subscribed to driver ${driverId}'s location`,
      );

      const key = `subscribed-clients-${driverId}`;
      console.log('Adding client to driver:', driverId);
      await this.redisService.addToSet(key, clientId);

      console.log(
        `Client ${clientId} subscribed to driver ${driverId}'s location`,
      );

      return {
        event: 'response',
        data: {
          success: true,
          message: `Subscribed to driver ${driverId}'s location`,
        },
      };
    } catch (error) {
      return {
        event: 'response',
        data: { success: false, message: error.message },
      };
    }
  }

  @SubscribeMessage('unsubscribe-location')
  @UseGuards(WebSocketAuthGuard, new SocketRolesGuard('client')) // Ensure only authenticated clients can access this handler
  @Roles('client') // Ensure only clients can access this handler
  async handleClientUnsubscription(
    @MessageBody() driverDto: { id: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const clientId = client.data.user.id;

      if (!clientId) {
        throw new Error('Client not authenticated');
      }

      const driverId = driverDto.id;
      const driver = await this.driverService.getUserById(driverId);
      if (!driver || driver.role !== 'driver') {
        throw new Error('Driver not found');
      }

      const key = `subscribed-clients-${driverId}`;
      console.log('Removing client from driver:', driverId);
      await this.redisService.removeFromSet(key, clientId);

      console.log(
        `Client ${clientId} unsubscribed from driver ${driverId}'s location`,
      );

      return {
        event: 'response',
        data: {
          success: true,
          message: `Unsubscribed from driver ${driverId}'s location`,
        },
      };
    } catch (error) {
      return {
        event: 'response',
        data: { success: false, message: error.message },
      };
    }
  }

  @SubscribeMessage('place-order')
  @UseGuards(WebSocketAuthGuard, new SocketRolesGuard('client')) // Ensure only authenticated clients can access this handler
  @Roles('client') // Ensure only clients can access this handler
  async handlePlaceOrder(
    @MessageBody() orderData: CreateOrderDto,
    @ConnectedSocket() client: Socket,
  ): Promise<WsResponse<any>> {
    try {
      const clientId = client.data.user.id;

      if (!clientId) {
        throw new Error('Client not authenticated');
      }

      const user = await this.driverService.getUserById(clientId);
      if (!user || user.role !== 'client') {
        throw new Error('Client not found');
      }

      const orderDataKeys = Object.keys(orderData);
      const orderDtoKeys = ['items', 'paymentMethod', 'address'];
      const extraKeys = orderDataKeys.filter(
        (key) => !orderDtoKeys.includes(key),
      );
      if (extraKeys.length > 0) {
        throw new Error(
          `Invalid key(s) in order data: ${extraKeys.join(', ')}`,
        );
      }

      if (!orderData.items || orderData.items.length === 0) {
        throw new Error('Order items are required');
      }

      if (!orderData.paymentMethod) {
        throw new Error('Payment method is required');
      }

      if (!orderData.address) {
        throw new Error('Delivery address is required');
      }

      // Call service method to place order
      const order = await this.orderService.createOrder(clientId, orderData);

      // Broadcast the order to subscribed drivers
      await this.broadcastNewOrder(order);

      return {
        event: 'response',
        data: {
          success: true,
          message: 'Order placed successfully',
          data: order,
        },
      };
    } catch (error) {
      return { event: 'response', data: { message: error.message } };
    }
  }

  @SubscribeMessage('update-order')
  @UseGuards(WebSocketAuthGuard, new SocketRolesGuard('client')) // Ensure only authenticated clients can access this handler
  @Roles('client') // Ensure only clients can access this handler
  async handleUpdateOrder(
    @MessageBody()
    orderData: UpdateOrderSocketDto,
    @ConnectedSocket() client: Socket,
  ): Promise<WsResponse<any>> {
    try {
      const clientId = client.data.user.id;

      if (!clientId) {
        throw new Error('Client not authenticated');
      }

      const user = await this.driverService.getUserById(clientId);
      if (!user || user.role !== 'client') {
        throw new Error('Client not found');
      }

      // If there are extra keys in the order data, throw an error
      const orderDataKeys = Object.keys(orderData);
      const orderDtoKeys = ['id', 'items', 'paymentMethod'];
      const extraKeys = orderDataKeys.filter(
        (key) => !orderDtoKeys.includes(key),
      );
      if (extraKeys.length > 0) {
        throw new Error(
          `Invalid key(s) in order data: ${extraKeys.join(', ')}`,
        );
      }

      // If the order ID is missing, throw an error
      if (!orderData.id) {
        throw new Error('Order ID is required');
      }

      // If the order items are missing, throw an error
      if (!orderData.items || orderData.items.length === 0) {
        throw new Error('Order items are required');
      }

      // If the payment method is missing, throw an error
      if (!orderData.paymentMethod) {
        throw new Error('Payment method is required');
      }

      const orderDto = new UpdateOrderDto();
      orderDto.items = orderData.items;
      orderDto.paymentMethod = orderData.paymentMethod;

      // Call service method to update order
      const order = await this.orderService.updateOrder(
        orderData.id,
        clientId,
        orderDto,
      );

      // Broadcast the order to subscribed drivers
      await this.broadcastOrderUpdate(order);

      return {
        event: 'response',
        data: {
          success: true,
          message: 'Order updated successfully',
          data: order,
        },
      };
    } catch (error) {
      return { event: 'response', data: { message: error.message } };
    }
  }

  async broadcastNewOrder(order: Order) {
    const driverIds = await this.redisService.getSet('pending-orders');
    driverIds.forEach(async (driverId: string) => {
      const socketId = await this.redisService.get(driverId);
      this.server.to(socketId).emit('new-order', {
        success: true,
        message: 'New order placed',
        data: order,
      });
    });
  }

  async broadcastOrderUpdate(order: Order) {
    console.log('Broadcasting pending order update:', order);

    const driverIds = await this.redisService.getSet('pending-orders');

    driverIds.forEach(async (driverId) => {
      const socketId = await this.redisService.get(driverId);
      console.log('Broadcasting order update to:', driverId, socketId);
      this.server.to(socketId).emit('order-update', order);
    });
  }
}
