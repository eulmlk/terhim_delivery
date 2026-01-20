import { Module } from '@nestjs/common';
import { DriverService } from './driver.service';
import { DriverController } from './driver.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from 'src/domain/order.entity';
import { JwtModule } from 'src/jwt/jwt.module';
import { JwtAuthGuard } from 'src/jwt/jwt.guard';
import { User } from 'src/domain/user.entity';
import { DriverLocation } from 'src/domain/driver-location.entity';
import { DriverGateway } from './driver.gateway';
import { RedisModule } from 'src/redis/redis.module';
import { Payment } from 'src/domain/payment.entity';
import { Activity } from 'src/domain/activity.entity';
import { GeolocationModule } from 'src/geolocation/geolocation.module';
import { OrderModule } from 'src/order/order.module';
import { OrderService } from 'src/order/order.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, User, DriverLocation, Payment, Activity]),
    JwtModule,
    RedisModule,
    GeolocationModule,
  ],
  providers: [DriverService, JwtAuthGuard, DriverGateway],
  controllers: [DriverController],
  exports: [DriverService],
})
export class DriverModule {}
