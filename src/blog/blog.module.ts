import { Module } from '@nestjs/common';
import { BlogService } from './blog.service';
import { BlogController } from './blog.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Blog } from 'src/domain/blog.entity';
import { User } from 'src/domain/user.entity';
import { CloudModule } from 'src/cloud/cloud.module';
import { JwtModule } from 'src/jwt/jwt.module';
import { BlogLike } from 'src/domain/blog-like.entity';
import { BlogComment } from 'src/domain/blog-comment.entity';
import { BlogView } from 'src/domain/blog-view.entity';
import { CommentLike } from 'src/domain/comment-like.entity';
import { Admin } from 'src/domain/admin.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Blog,
      User,
      BlogLike,
      BlogComment,
      BlogView,
      CommentLike,
      Admin,
    ]),
    CloudModule,
    JwtModule,
  ],
  providers: [BlogService],
  controllers: [BlogController],
})
export class BlogModule {}
