import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Blog } from './blog.entity';

@Entity()
@Unique(['blog', 'userId'])
export class BlogLike {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Blog, (blog) => blog.likes)
  blog: Blog;

  @Column()
  userId: string;

  @Column()
  likedAt: Date;
}
