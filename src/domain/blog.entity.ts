import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BlogLike } from './blog-like.entity';
import { BlogComment } from './blog-comment.entity';
import { BlogView } from './blog-view.entity';
import { Admin } from './admin.entity';

@Entity('blogs')
export class Blog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Admin, (admin) => admin.blogs)
  user: Admin;

  @Column()
  title: string;

  @Column()
  createdAt: Date;

  @Column()
  updatedAt: Date;

  @Column('text')
  content: string;

  @Column({ nullable: true })
  imageUrl?: string;

  @OneToMany(() => BlogLike, (like) => like.blog)
  likes: BlogLike[];

  @OneToMany(() => BlogComment, (comment) => comment.blog)
  comments: BlogComment[];

  @OneToMany(() => BlogView, (view) => view.blog)
  views: BlogView[];

  @Column({ default: 0 })
  likesCount: number;

  @Column({ default: 0 })
  commentsCount: number;

  @Column({ default: 0 })
  viewsCount: number;

  @Column({ default: 0 })
  popularity: number;
}
