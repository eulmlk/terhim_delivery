import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/domain/user.entity';
import { Order } from 'src/domain/order.entity';
import { JwtAuthGuard } from 'src/jwt/jwt.guard';
import { JwtModule } from 'src/jwt/jwt.module';
import { Menu } from 'src/domain/menu.entity';
import { OrderItem } from 'src/domain/order-item.entity';
import { Activity } from 'src/domain/activity.entity';
import { OrderGateway } from './order.gateway';
import { DriverModule } from 'src/driver/driver.module';
import { DriverService } from 'src/driver/driver.service';
import { RedisModule } from 'src/redis/redis.module';
import { GeolocationModule } from 'src/geolocation/geolocation.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, User, Menu, OrderItem, Activity]),
    JwtModule,
    DriverModule,
    RedisModule,
    GeolocationModule,
  ],
  providers: [OrderService, JwtAuthGuard, OrderGateway],
  controllers: [OrderController],
})
export class OrderModule {}
