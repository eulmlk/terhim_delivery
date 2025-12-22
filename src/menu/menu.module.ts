import { Module } from '@nestjs/common';
import { MenuService } from './menu.service';
import { MenuController } from './menu.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Menu } from 'src/domain/menu.entity';
import { User } from 'src/domain/user.entity';
import { JwtModule } from 'src/jwt/jwt.module';
import { JwtAuthGuard } from 'src/jwt/jwt.guard';

@Module({
  imports: [TypeOrmModule.forFeature([Menu, User]), JwtModule],
  providers: [MenuService, JwtAuthGuard],
  controllers: [MenuController],
})
export class MenuModule {}
