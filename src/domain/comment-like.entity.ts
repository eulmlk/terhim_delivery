import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { BlogComment } from './blog-comment.entity';

@Entity()
@Unique(['comment', 'userId'])
export class CommentLike {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => BlogComment, (comment) => comment.likes)
  comment: BlogComment;

  @Column()
  userId: string;

  @Column()
  likedAt: Date;
}
