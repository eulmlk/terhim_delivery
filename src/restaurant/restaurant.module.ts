import { Module } from '@nestjs/common';
import { RestaurantService } from './restaurant.service';
import { RestaurantController } from './restaurant.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Restaurant } from 'src/domain/restaurant.entity';
import { JwtAuthGuard } from 'src/jwt/jwt.guard';
import { JwtModule } from 'src/jwt/jwt.module';
import { Menu } from 'src/domain/menu.entity';
import { CloudModule } from 'src/cloud/cloud.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Restaurant, Menu]),
    JwtModule,
    CloudModule,
  ],
  providers: [RestaurantService],
  controllers: [RestaurantController],
})
export class RestaurantModule {}
