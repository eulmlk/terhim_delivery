import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from 'src/domain/order.entity';
import { Repository } from 'typeorm';
import { UpdateLocationDto } from './dto/update-location.dto';
import { DriverLocation } from 'src/domain/driver-location.entity';
import { validate as isValidUUID } from 'uuid';
import { User } from 'src/domain/user.entity';

@Injectable()
export class DriverService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(DriverLocation)
    private readonly driverLocationRepository: Repository<DriverLocation>,
  ) {}

  async getUserById(userId: string) {
    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid driver id.');
    }

    return await this.userRepository.findOne({
      where: { id: userId },
    });
  }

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

  async updateLocation(updateLocationDto: UpdateLocationDto, driverId: string) {
    if (!isValidUUID(driverId)) {
      throw new BadRequestException('Invalid driver id.');
    }

    const driver = await this.userRepository.findOne({
      where: { id: driverId },
    });

    if (!driver || driver.role !== 'driver') {
      throw new NotFoundException('Driver not found.');
    }

    const driverLocation = this.driverLocationRepository.create({
      driver: driver,
      ...updateLocationDto,
    });

    return this.driverLocationRepository.save(driverLocation);
  }
}
