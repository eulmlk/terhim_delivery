import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/domain/user.entity';
import { Order } from 'src/domain/order.entity';
import { JwtModule } from 'src/jwt/jwt.module';
import { Payment } from 'src/domain/payment.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Payment, Order]), JwtModule],
  providers: [PaymentService],
  controllers: [PaymentController],
})
export class PaymentModule {}
