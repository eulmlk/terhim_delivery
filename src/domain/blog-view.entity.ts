import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Blog } from './blog.entity';
import { User } from './user.entity';

@Entity()
export class BlogView {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Blog, (blog) => blog.views, { onDelete: 'CASCADE' })
  blog: Blog;

  @ManyToOne(() => User, (user) => user.views, { onDelete: 'CASCADE' })
  user: User;

  @Column()
  viewedAt: Date;
}
