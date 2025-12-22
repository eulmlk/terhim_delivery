import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from 'src/domain/order.entity';
import { Repository } from 'typeorm';

@Injectable()
export class DriverService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
  ) {}

  // Get all pending orders
  async getPendingOrders() {
    return this.orderRepository.find({
      where: { status: 'pending' },
      relations: ['user', 'menuItems'],
    });
  }

  // Get picked-up (accepted) orders for a specific driver
  async getPickedUpOrders(driverId: string) {
    return this.orderRepository.find({
      where: { status: 'accepted', user: { id: driverId } },
      relations: ['user', 'menuItems'],
    });
  }

  // Update order status (accept or reject)
  async updateOrderStatus(orderId: string, status: string, driverId: string) {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['user'],
    });

    if (!order) throw new NotFoundException('Order not found');
    if (order.status !== 'pending')
      throw new ForbiddenException('Order is no longer pending');

    order.status = status;
    order.user = { id: driverId } as any; // Assign driver to the order
    return this.orderRepository.save(order);
  }

  // Mark an order as completed
  async markOrderAsCompleted(orderId: string, driverId: string) {
    const order = await this.orderRepository.findOne({
      where: { id: orderId, status: 'accepted', user: { id: driverId } },
    });

    if (!order)
      throw new NotFoundException(
        'Order not found or not accepted by this driver',
      );

    order.status = 'completed';
    return this.orderRepository.save(order);
  }
}
