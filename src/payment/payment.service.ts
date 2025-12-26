import { Injectable } from '@nestjs/common';
import { MakePaymentDto } from './dto/make-payment.dto';
import { Order } from 'src/domain/order.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/domain/user.entity';
import { Menu } from 'src/domain/menu.entity';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Menu)
    private readonly menuRepository: Repository<Menu>,
  ) {}

  makePayment(userId: any, makePaymentDto: MakePaymentDto) {
    throw new Error('Method not implemented.');
  }
}
