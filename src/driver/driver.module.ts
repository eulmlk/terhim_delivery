import { Module } from '@nestjs/common';
import { DriverService } from './driver.service';
import { DriverController } from './driver.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from 'src/domain/order.entity';
import { JwtModule } from 'src/jwt/jwt.module';
import { JwtAuthGuard } from 'src/jwt/jwt.guard';

@Module({
  imports: [TypeOrmModule.forFeature([Order]), JwtModule],
  providers: [DriverService, JwtAuthGuard],
  controllers: [DriverController],
})
export class DriverModule {}
