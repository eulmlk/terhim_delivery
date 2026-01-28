import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { BlogComment } from './blog-comment.entity';
import { User } from './user.entity';

@Entity()
@Unique(['comment', 'user'])
export class CommentLike {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => BlogComment, (comment) => comment.likes, {
    onDelete: 'CASCADE',
  })
  comment: BlogComment;

  @ManyToOne(() => User, (user) => user.commentLikes, { onDelete: 'CASCADE' })
  user: User;

  @Column()
  likedAt: Date;
}
