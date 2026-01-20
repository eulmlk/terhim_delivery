import { Module } from '@nestjs/common';
import { GeolocationService } from './geolocation.service';
import { HttpModule } from '@nestjs/axios';
import { RedisModule } from 'src/redis/redis.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from 'src/domain/order.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Order]), HttpModule, RedisModule],
  providers: [GeolocationService],
  exports: [GeolocationService],
})
export class GeolocationModule {}
