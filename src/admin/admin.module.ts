import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Admin } from 'src/domain/admin.entity';
import { User } from 'src/domain/user.entity';
import { JwtService } from 'src/jwt/jwt.service';
import { JwtModule } from 'src/jwt/jwt.module';

@Module({
  imports: [TypeOrmModule.forFeature([Admin, User]), JwtModule],
  providers: [AdminService, JwtService],
  controllers: [AdminController],
  exports: [AdminService, JwtService],
})
export class AdminModule {}
