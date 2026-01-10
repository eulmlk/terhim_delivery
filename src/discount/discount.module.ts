import { Module } from '@nestjs/common';
import { DiscountService } from './discount.service';
import { DiscountController } from './discount.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Discount } from 'src/domain/discount.entity';
import { Menu } from 'src/domain/menu.entity';
import { User } from 'src/domain/user.entity';
import { JwtModule } from 'src/jwt/jwt.module';

@Module({
  imports: [TypeOrmModule.forFeature([Discount, Menu, User]), JwtModule],
  providers: [DiscountService],
  controllers: [DiscountController],
})
export class DiscountModule {}
