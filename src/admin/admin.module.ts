import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Admin } from 'src/domain/admin.entity';
import { User } from 'src/domain/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Admin, User])],
  providers: [AdminService],
  controllers: [AdminController],
})
export class AdminModule {}
