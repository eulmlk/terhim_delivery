import { Module } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { ProfileController } from './profile.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/domain/user.entity';
import { CloudModule } from 'src/cloud/cloud.module';
import { JwtModule } from 'src/jwt/jwt.module';

@Module({
  imports: [TypeOrmModule.forFeature([User]), CloudModule, JwtModule],
  providers: [ProfileService],
  controllers: [ProfileController],
})
export class ProfileModule {}
