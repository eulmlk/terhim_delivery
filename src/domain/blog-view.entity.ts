import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Blog } from './blog.entity';
import { User } from './user.entity';

@Entity()
export class BlogView {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Blog, (blog) => blog.views)
  blog: Blog;

  @ManyToOne(() => User, (user) => user.viewedBlogs)
  user: User;

  @Column()
  viewedAt: Date;
}
