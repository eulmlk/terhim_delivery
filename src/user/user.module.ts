import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { User } from 'src/domain/user.entity';
import { RedisModule } from 'src/redis/redis.module';
import { JwtModule } from '../jwt/jwt.module';
import { OtpModule } from 'src/otp/otp.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    RedisModule,
    JwtModule,
    OtpModule,
  ], // Import JwtModule here
  providers: [UserService],
  controllers: [UserController],
})
export class UserModule {}
