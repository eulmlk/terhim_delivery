import { Module } from '@nestjs/common';
import { BlogService } from './blog.service';
import { BlogController } from './blog.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Blog } from 'src/domain/blog.entity';
import { User } from 'src/domain/user.entity';
import { CloudModule } from 'src/cloud/cloud.module';
import { JwtModule } from 'src/jwt/jwt.module';

@Module({
  imports: [TypeOrmModule.forFeature([Blog, User]), CloudModule, JwtModule],
  providers: [BlogService],
  controllers: [BlogController],
})
export class BlogModule {}
