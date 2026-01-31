import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from 'src/domain/order.entity';
import { Between, Brackets, Like, Repository } from 'typeorm';
import { UpdateLocationDto } from './dto/update-location.dto';
import { DriverLocation } from 'src/domain/driver-location.entity';
import { validate as isValidUUID } from 'uuid';
import { User } from 'src/domain/user.entity';
import { DriverLoginDto } from './dto/driver-login.dto';
import { RedisService } from 'src/redis/redis.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from 'src/jwt/jwt.service';
import { Payment } from 'src/domain/payment.entity';
import { Activity } from 'src/domain/activity.entity';
import { GeolocationService } from 'src/geolocation/geolocation.service';

@Injectable()
export class DriverService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(DriverLocation)
    private readonly driverLocationRepository: Repository<DriverLocation>,
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    @InjectRepository(Activity)
    private readonly activityRepository: Repository<Activity>,
    private readonly redisService: RedisService,
    private readonly jwtService: JwtService,
    private readonly geolocationService: GeolocationService,
  ) {}

  async getOrderJSON(order: Order): Promise<any> {
    const totalAmount = await this.geolocationService.calculateTotalAmount(
      order.id,
    );
    const price = order.totalAmount;

    return {
      ...order,
      price,
      deliveryFee: totalAmount - price,
      total: totalAmount,
    };
  }

  async getUserById(userId: string) {
    console.log('userId', userId);
    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user id.');
    }

    return await this.userRepository.findOne({
      where: { id: userId },
    });
  }

  async login(loginDto: DriverLoginDto) {
    // Get the hashed OTP from Redis
    const hashedOtp = await this.redisService.get(loginDto.phoneNumber);

    // If OTP is not found, throw an error
    if (!hashedOtp) {
      throw new UnauthorizedException('Invalid or expired OTP.');
    }

    // Compare the provided OTP with the hashed OTP
    const isOtpValid = await bcrypt.compare(loginDto.otp, hashedOtp);
    if (!isOtpValid) {
      throw new UnauthorizedException('Invalid or expired OTP.');
    }

    // Remove the OTP from Redis
    await this.redisService.delete(loginDto.phoneNumber);

    // Search for the user with the provided phone number
    const user = await this.userRepository.findOne({
      where: { phoneNumber: loginDto.phoneNumber, role: 'driver' },
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    // If user is found, return the user data and two JWT tokens
    const payload = {
      id: user.id,
      phoneNumber: user.phoneNumber,
      role: user.role,
    };
    const accessToken = this.jwtService.generateToken(payload, 'access');
    const refreshToken = this.jwtService.generateToken(payload, 'refresh');
    const data = { ...user, accessToken, refreshToken };

    // Add the refresh token to Redis
    await this.redisService.set(
      `refreshToken:${user.id}`,
      refreshToken,
      7 * 24 * 60 * 60,
    ); // 7 days

    return data;
  }

  // Get all pending orders
  async getPendingOrders() {
    return this.orderRepository.find({
      where: { status: 'pending' },
      relations: ['user', 'items'],
    });
  }

  async getPendingOrdersWithParams(
    page: number,
    limit: number,
    search: string,
  ) {
    if (Number.isNaN(page)) {
      page = 1;
    }

    if (Number.isNaN(limit)) {
      limit = 10;
    }

    if (page < 1) {
      throw new BadRequestException('Page number must be greater than 0');
    }

    if (limit < 1) {
      throw new BadRequestException('Limit must be greater than 0');
    }

    if (search == undefined || search.length === 0) {
      const [orders, total] = await this.orderRepository.findAndCount({
        where: { status: 'pending' },
        relations: ['user', 'items'],
        take: limit,
        skip: (page - 1) * limit,
      });

      return { orders, total, page, limit };
    }

    if (search.length < 3) {
      throw new BadRequestException(
        'Search query must be at least 3 characters',
      );
    }

    const query = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('items.menuItem', 'menuItem')
      .where('order.status = :status', { status: 'pending' })
      .andWhere(
        new Brackets((qb) => {
          qb.where('user.firstName LIKE :search', { search: `%${search}%` })
            .orWhere('user.lastName LIKE :search', { search: `%${search}%` })
            .orWhere('menuItem.name LIKE :search', { search: `%${search}%` });
        }),
      )
      .take(limit)
      .skip((page - 1) * limit);

    const [orders, total] = await query.getManyAndCount();

    const orderJSONs = [];
    for (const order of orders) {
      orderJSONs.push(await this.getOrderJSON(order));
    }

    return { orders: orderJSONs, total, page, limit };
  }

  // Get picked-up (accepted) orders for a specific driver
  async getPickedUpOrders(driverId: string, status: string) {
    if (!isValidUUID(driverId)) {
      throw new BadRequestException('Invalid driver id.');
    }

    if (status === undefined || status.length === 0) {
      throw new BadRequestException('status is required');
    }

    if (status !== 'picked-up' && status !== 'accepted') {
      throw new BadRequestException(
        "status must be either 'picked-up' or 'accepted'",
      );
    }

    console.log('driverId', driverId);
    console.log('status', status);

    return this.orderRepository.find({
      where: { status, driver: { id: driverId } },
      relations: ['driver', 'items', 'user'],
    });
  }

  // Update order status (accept or reject)
  async updateOrderStatus(orderId: string, status: string, driverId: string) {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['driver', 'user'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (status === 'accepted' && order.status !== 'pending') {
      throw new ForbiddenException('Order is no longer pending');
    }

    if (status === 'picked-up' && order.status !== 'accepted') {
      throw new ForbiddenException('Order is not accepted');
    }

    order.status = status;
    const driver = await this.userRepository.findOne({
      where: { id: driverId },
    });

    if (!driver || driver.role !== 'driver') {
      throw new NotFoundException('Driver not found');
    }

    order.driver = driver; // Assign the driver to the order
    order.respondedAt = new Date();

    const activity = this.activityRepository.create({
      user: driver,
      action:
        order.status === 'accepted'
          ? `Accepted order ${order.id}`
          : `Picked Up order ${order.id}`,
      performedAt: new Date(),
    });

    await this.activityRepository.save(activity);
    return await this.getOrderJSON(await this.orderRepository.save(order));
  }

  // Mark an order as completed
  async markOrderAsCompleted(orderId: string, driverId: string) {
    const driver = await this.userRepository.findOne({
      where: { id: driverId },
      relations: ['ordersAsDriver'],
    });

    console.log(driver);

    if (!driver || driver.role !== 'driver') {
      throw new NotFoundException('Driver not found');
    }

    const order = await this.orderRepository.findOne({
      where: { id: orderId, status: 'picked-up' },
      relations: ['driver'],
    });

    if (!order || order.driver.id !== driverId) {
      throw new NotFoundException(
        'Order not found or not picked up by this driver',
      );
    }

    if (order.paymentMethod === 'chapa') {
      const payment = await this.paymentRepository.findOne({
        where: { order },
      });

      if (!payment) {
        throw new BadRequestException(
          'Cannot complete order without payment for this order.',
        );
      }

      if (payment.status !== 'completed') {
        throw new BadRequestException(
          'Payment for this order has not been completed.',
        );
      }
    } else {
      const payment = this.paymentRepository.create({
        order,
        status: 'completed',
        amount: await this.geolocationService.calculateTotalAmount(order.id),
        paymentDate: new Date(),
      });

      console.log(payment);

      await this.paymentRepository.save(payment);
    }

    order.status = 'completed';
    order.deliveredAt = new Date();

    const activity = this.activityRepository.create({
      user: driver,
      action: `Completed order ${order.id}`,
      performedAt: new Date(),
    });

    await this.activityRepository.save(activity);

    return await this.getOrderJSON(await this.orderRepository.save(order));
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

  async getCompletedOrders(
    driverId: string,
    startDate: string,
    endDate: string,
    page: number,
    limit: number,
  ): Promise<any> {
    if (!isValidUUID(driverId)) {
      throw new BadRequestException('Invalid driver id.');
    }

    const driver = await this.userRepository.findOne({
      where: { id: driverId },
    });

    if (!driver || driver.role !== 'driver') {
      throw new NotFoundException('Driver not found.');
    }

    if (Number.isNaN(page)) {
      page = 1;
    }

    if (Number.isNaN(limit)) {
      limit = 10;
    }

    if (page < 1) {
      throw new BadRequestException('Page number must be greater than 0');
    }

    if (limit < 1) {
      throw new BadRequestException('Limit must be greater than 0');
    }

    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate
      ? new Date(startDate)
      : new Date(end.getTime() - 24 * 60 * 60 * 1000);

    if (Number.isNaN(start.getTime())) {
      throw new BadRequestException('Invalid start date');
    }

    if (Number.isNaN(end.getTime())) {
      throw new BadRequestException('Invalid end date');
    }

    const [orders, count] = await this.orderRepository.findAndCount({
      where: {
        driver: { id: driverId },
        status: 'completed',
        deliveredAt: Between(start, end),
      },
      relations: ['user', 'items'],
      take: limit,
      skip: (page - 1) * limit,
    });

    const orderJSONs = [];
    let total = 0;

    for (const order of orders) {
      const newOrder = await this.getOrderJSON(order);
      orderJSONs.push(newOrder);
      total += newOrder.total;
    }

    return { orders: orderJSONs, count, page, limit, earnings: total };
  }
}
