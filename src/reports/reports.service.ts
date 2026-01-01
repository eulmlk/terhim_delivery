import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Activity } from 'src/domain/activity.entity';
import { Menu } from 'src/domain/menu.entity';
import { Order } from 'src/domain/order.entity';
import { Payment } from 'src/domain/payment.entity';
import { User } from 'src/domain/user.entity';
import { Repository, Between } from 'typeorm';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(Activity)
    private activityRepository: Repository<Activity>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
  ) {}

  async getUserActions(type: string) {
    const userActions = await this.activityRepository.find({
      where: { user: { role: type } },
    });

    return userActions;
  }

  async getTodayEarnings() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const payments = await this.paymentRepository.find({
      where: { paymentDate: Between(today, tomorrow) },
      relations: ['order', 'order.user', 'order.items', 'order.items.menuItem'],
    });

    const totalEarnings = payments.reduce(
      (sum, payment) => sum + payment.order.totalAmount,
      0,
    );

    return { totalEarnings, payments };
  }

  async getTodayOrders(delivered: boolean) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const orders = await this.orderRepository.find({
      where: {
        createdAt: Between(today, tomorrow),
        ...(delivered ? { status: 'completed' } : {}),
      },
    });

    return { count: orders.length, orders };
  }
}
