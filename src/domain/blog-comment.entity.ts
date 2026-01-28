import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Blog } from './blog.entity';
import { CommentLike } from './comment-like.entity';
import { User } from './user.entity';

@Entity()
export class BlogComment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  content: string;

  @ManyToOne(() => Blog, (blog) => blog.comments, { onDelete: 'CASCADE' })
  blog: Blog;

  @ManyToOne(() => User, (user) => user.comments, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => BlogComment, (comment) => comment.replies, {
    nullable: true,
  })
  parent: BlogComment;

  @OneToMany(() => BlogComment, (comment) => comment.parent)
  replies: BlogComment[];

  @Column()
  createdAt: Date;

  @Column()
  updatedAt: Date;

  @OneToMany(() => CommentLike, (like) => like.comment)
  likes: CommentLike[];
}
