import { Module } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { RatingsController } from './ratings.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/domain/user.entity';
import { UserRating } from 'src/domain/user-rating.entity';
import { JwtModule } from 'src/jwt/jwt.module';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserRating]), JwtModule],
  providers: [RatingsService],
  controllers: [RatingsController],
})
export class RatingsModule {}
