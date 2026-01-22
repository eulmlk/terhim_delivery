import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { Order } from 'src/domain/order.entity';
import { User } from 'src/domain/user.entity';
import { validate as isValidUUID } from 'uuid';
import { Menu } from 'src/domain/menu.entity';
import { OrderItem } from 'src/domain/order-item.entity';
import { Activity } from 'src/domain/activity.entity';
import { GeolocationService } from 'src/geolocation/geolocation.service';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Menu)
    private readonly menuRepository: Repository<Menu>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Activity)
    private readonly activityRepository: Repository<Activity>,
    private readonly geolocationService: GeolocationService,
  ) {}

  private async validateUserId(userId: string): Promise<void> {
    if (!isValidUUID(userId)) {
      throw new ForbiddenException('Invalid user ID format');
    }

    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new ForbiddenException('User not found');
    }
  }

  private async validateOrderId(orderId: string): Promise<void> {
    if (!isValidUUID(orderId)) {
      throw new ForbiddenException('Invalid order ID format');
    }

    const order = await this.orderRepository.findOne({
      where: { id: orderId },
    });
    if (!order) {
      throw new ForbiddenException('Order not found');
    }
  }

  async getOrderJSON(order: Order): Promise<any> {
    const totalAmount = await this.geolocationService.calculateTotalAmount(
      order.id,
    );
    const price = order.totalAmount;

    const result = {
      ...order,
      price,
      deliveryFee: totalAmount - price,
      total: totalAmount,
    };

    return result;
  }

  async createOrder(userId: string, createOrderDto: CreateOrderDto) {
    await this.validateUserId(userId);

    const user = await this.userRepository.findOneOrFail({
      where: { id: userId },
    });

    const menuItems: OrderItem[] = [];

    for (const item of createOrderDto.items) {
      if (!isValidUUID(item.menuItemId)) {
        throw new BadRequestException('Invalid menu item ID format');
      }

      const menuItem = await this.menuRepository.findOne({
        where: { id: item.menuItemId },
      });

      if (!menuItem) {
        throw new NotFoundException('Menu item not found: ' + item.menuItemId);
      }

      menuItems.push(
        this.orderItemRepository.create({
          menuItem,
          quantity: item.quantity,
        }),
      );
    }

    const orderData = {
      ...createOrderDto,
      status: 'pending',
    };

    const order = this.orderRepository.create(orderData);
    order.user = user;
    order.items = menuItems;

    const activity = this.activityRepository.create({
      user,
      action: `Ordered ${menuItems.length} items`,
      performedAt: new Date(),
    });

    await this.activityRepository.save(activity);

    return await this.getOrderJSON(await this.orderRepository.save(order));
  }

  async getOrdersByUserId(userId: string) {
    await this.validateUserId(userId);

    const user = await this.userRepository.findOneOrFail({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const orders = await this.orderRepository.find({
      where: { user: { id: userId } }, // Filter by userId
      relations: ['items'], // Include menuItems in the response
    });

    const orderJsons = [];
    for (const order of orders) {
      orderJsons.push(await this.getOrderJSON(order));
    }

    return orderJsons;
  }

  async getOrderById(orderId: string, userId: string) {
    await this.validateOrderId(orderId);
    await this.validateUserId(userId);

    const order = await this.orderRepository.findOne({
      where: { id: orderId, user: { id: userId } },
      relations: ['user', 'items', 'items.menuItem'],
    });

    console.log(order);

    if (!order) {
      throw new ForbiddenException('Order not found or you do not have access');
    }

    return await this.getOrderJSON(order);
  }

  async updateOrder(
    orderId: string,
    userId: string,
    updateOrderDto: UpdateOrderDto,
  ) {
    await this.validateOrderId(orderId);
    await this.validateUserId(userId);

    const order = await this.getOrderById(orderId, userId);
    if (order.status !== 'pending') {
      throw new ForbiddenException('Only pending orders can be updated');
    }

    const menuItems: OrderItem[] = [];

    for (const item of updateOrderDto.items) {
      if (!isValidUUID(item.menuItemId)) {
        throw new BadRequestException(
          'Invalid menu item ID format: ' + item.menuItemId,
        );
      }

      const menuItem = await this.menuRepository.findOne({
        where: { id: item.menuItemId },
      });

      if (!menuItem) {
        throw new NotFoundException('Menu item not found: ' + item.menuItemId);
      }

      menuItems.push(
        this.orderItemRepository.create({
          menuItem,
          quantity: item.quantity,
        }),
      );
    }

    for (const item of order.items) {
      await this.orderItemRepository.remove(item);
    }

    Object.assign(order, updateOrderDto);
    order.items = menuItems;

    const activity = this.activityRepository.create({
      user: order.user,
      action: `Updated order ${order.id}`,
      performedAt: new Date(),
    });

    await this.activityRepository.save(activity);

    return await this.getOrderJSON(await this.orderRepository.save(order));
  }

  async cancelOrder(orderId: string, userId: string) {
    await this.validateOrderId(orderId);
    await this.validateUserId(userId);

    const order = await this.getOrderById(orderId, userId);
    if (order.status !== 'pending') {
      throw new ForbiddenException('Only pending orders can be canceled');
    }

    order.status = 'canceled';
    const activity = this.activityRepository.create({
      user: order.user,
      action: `Canceled order ${order.id}`,
      performedAt: new Date(),
    });

    await this.activityRepository.save(activity);
    return await this.getOrderJSON(await this.orderRepository.save(order));
  }
}
