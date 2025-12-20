import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { Order } from 'src/domain/order.entity';
import { User } from 'src/domain/user.entity';
import { validate as isValidUUID } from 'uuid';
import { Menu } from 'src/domain/menu.entity';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Menu)
    private readonly menuRepository: Repository<Menu>,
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

  async createOrder(
    userId: string,
    createOrderDto: CreateOrderDto,
  ): Promise<Order> {
    await this.validateUserId(userId);

    const user = await this.userRepository.findOneOrFail({
      where: { id: userId },
    });

    const menuItems = await this.menuRepository.findByIds(
      createOrderDto.menuItemIds,
    ); // Fetch menu items

    if (menuItems.length !== createOrderDto.menuItemIds.length) {
      throw new NotFoundException('Some menu items were not found');
    }

    const order = this.orderRepository.create({
      ...createOrderDto,
      user,
      menuItems, // Associate fetched menu items
      status: 'pending',
    });

    return await this.orderRepository.save(order);
  }

  async getOrdersByUserId(userId: string): Promise<Order[]> {
    await this.validateUserId(userId);

    const user = await this.userRepository.findOneOrFail({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    console.log(user);

    return await this.orderRepository.find({
      where: { user: { id: userId } }, // Filter by userId
      relations: ['menuItems'], // Include menuItems in the response
    });
  }

  async getOrderById(orderId: string, userId: string): Promise<Order> {
    await this.validateOrderId(orderId);
    await this.validateUserId(userId);

    const order = await this.orderRepository.findOne({
      where: { id: orderId, user: { id: userId } },
      relations: ['user', 'menuItems'],
    });

    if (!order) {
      throw new ForbiddenException('Order not found or you do not have access');
    }

    return order;
  }

  async updateOrder(
    orderId: string,
    userId: string,
    updateOrderDto: UpdateOrderDto,
  ): Promise<Order> {
    await this.validateOrderId(orderId);
    await this.validateUserId(userId);

    const order = await this.getOrderById(orderId, userId);
    if (order.status !== 'pending') {
      throw new ForbiddenException('Only pending orders can be updated');
    }

    Object.assign(order, updateOrderDto);
    return await this.orderRepository.save(order);
  }

  async cancelOrder(orderId: string, userId: string): Promise<Order> {
    await this.validateOrderId(orderId);
    await this.validateUserId(userId);

    const order = await this.getOrderById(orderId, userId);
    if (order.status !== 'pending') {
      throw new ForbiddenException('Only pending orders can be canceled');
    }

    order.status = 'canceled';
    return await this.orderRepository.save(order);
  }

  async getAllPendingOrders(): Promise<Order[]> {
    return await this.orderRepository.find({
      where: { status: 'pending' },
      relations: ['user', 'menuItems'],
    });
  }

  async getPendingOrderById(orderId: string): Promise<Order> {
    await this.validateOrderId(orderId);

    const order = await this.orderRepository.findOne({
      where: { id: orderId, status: 'pending' },
      relations: ['user', 'menuItems'],
    });
    if (!order) {
      throw new ForbiddenException('Pending order not found');
    }
    return order;
  }
}
