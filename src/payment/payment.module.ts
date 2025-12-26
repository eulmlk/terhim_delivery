import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/domain/user.entity';
import { Menu } from 'src/domain/menu.entity';
import { Order } from 'src/domain/order.entity';
import { JwtModule } from 'src/jwt/jwt.module';

@Module({
  imports: [TypeOrmModule.forFeature([User, Menu, Order]), JwtModule],
  providers: [PaymentService],
  controllers: [PaymentController],
})
export class PaymentModule {}
