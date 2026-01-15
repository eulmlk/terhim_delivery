import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Activity } from 'src/domain/activity.entity';
import { Order } from 'src/domain/order.entity';
import { Payment } from 'src/domain/payment.entity';
import { UserRating } from 'src/domain/user-rating.entity';
import { User } from 'src/domain/user.entity';
import { Repository, Between } from 'typeorm';
import { validate as isValidUUID } from 'uuid';

// Helper function to handle default date range
function getDateRange(start?: Date, end?: Date): { start: Date; end: Date } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (Number.isNaN(start?.getTime())) {
    start = today;
  }

  if (Number.isNaN(end?.getTime())) {
    end = today;
  }

  if (start > end) {
    throw new BadRequestException(
      'Start date must be earlier than the end date.',
    );
  }

  return { start: start, end: end };
}

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(Activity)
    private activityRepository: Repository<Activity>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(UserRating)
    private userRatingRepository: Repository<UserRating>,
  ) {}

  async getUserActions(type: string, start?: Date, end?: Date) {
    if (!type) {
      throw new BadRequestException('User role type must be specified.');
    }

    const { start: rangeStart, end: rangeEnd } = getDateRange(start, end);

    // Query the repository
    const userActions = await this.activityRepository.find({
      where: {
        user: { role: type },
        performedAt: Between(rangeStart, rangeEnd),
      },
    });

    return userActions;
  }

  async getEarnings(start?: Date, end?: Date) {
    const { start: rangeStart, end: rangeEnd } = getDateRange(start, end);

    const payments = await this.paymentRepository.find({
      where: { paymentDate: Between(rangeStart, rangeEnd) },
      relations: ['order', 'order.user', 'order.items', 'order.items.menuItem'],
    });

    const totalEarnings = payments.reduce(
      (sum, payment) => sum + payment.order.totalAmount,
      0,
    );

    return { totalEarnings, payments };
  }

  async getOrderReport(delivered: boolean, start?: Date, end?: Date) {
    const { start: rangeStart, end: rangeEnd } = getDateRange(start, end);

    const orders = await this.orderRepository.find({
      where: {
        createdAt: Between(rangeStart, rangeEnd),
        ...(delivered ? { status: 'completed' } : {}),
      },
    });

    return { count: orders.length, orders };
  }

  async getDriverPerformance(driverId: string, start?: Date, end?: Date) {
    const { start: rangeStart, end: rangeEnd } = getDateRange(start, end);

    if (!isValidUUID(driverId)) {
      throw new BadRequestException('Invalid driver ID.');
    }

    const driver = await this.userRepository.findOne({
      where: { id: driverId, role: 'driver' },
    });

    if (!driver) {
      throw new BadRequestException('Driver not found.');
    }

    const orders = await this.orderRepository.find({
      where: {
        driver,
        createdAt: Between(rangeStart, rangeEnd),
      },
    });

    const orderCount = orders.length;
    const totalAmount = orders.reduce(
      (sum, order) => sum + order.totalAmount,
      0,
    );

    const completedOrders = orders.filter(
      (order) => order.status === 'completed',
    );

    const rejectedOrders = orders.filter(
      (order) => order.status === 'rejected',
    );

    const ratings = await this.userRatingRepository.find({
      where: { ratee: driver },
    });

    const averageRating =
      ratings.reduce((sum, rating) => sum + rating.rating, 0) / ratings.length;

    const averageDeliveryTime =
      orders.reduce((sum, order) => sum + order.deliveryTime, 0) /
      orders.length;

    const performance = {
      orderCount,
      totalAmount,
      completedOrders,
      rejectedOrders,
      averageRating,
      averageDeliveryTime,
    };

    return performance;
  }
}
