import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Blog } from './blog.entity';
import { User } from './user.entity';

@Entity()
@Unique(['blog', 'user'])
export class BlogLike {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Blog, (blog) => blog.likes)
  blog: Blog;

  @ManyToOne(() => User, (user) => user.likedBlogs)
  user: User;

  @Column()
  likedAt: Date;
}
