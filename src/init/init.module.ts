import { Module } from '@nestjs/common';
import { InitService } from './init.service';
import { AdminModule } from 'src/admin/admin.module';
import { AdminService } from 'src/admin/admin.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Admin } from 'src/domain/admin.entity';
import { User } from 'src/domain/user.entity';
import { JwtModule, JwtService } from '@nestjs/jwt';

@Module({
  imports: [AdminModule, TypeOrmModule.forFeature([Admin, User]), JwtModule],
  providers: [InitService, AdminService, JwtService],
})
export class InitModule {}
