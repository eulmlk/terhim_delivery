import { Module } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Payment } from 'src/domain/payment.entity';
import { Activity } from 'src/domain/activity.entity';
import { Order } from 'src/domain/order.entity';
import { JwtModule } from 'src/jwt/jwt.module';

@Module({
  imports: [TypeOrmModule.forFeature([Order, Activity, Payment]), JwtModule],
  providers: [ReportsService],
  controllers: [ReportsController],
})
export class ReportsModule {}
