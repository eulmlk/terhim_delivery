import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './user.entity';
import { BlogComment } from './blog-comment.entity';

@Entity()
export class CommentLike {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => BlogComment, (comment) => comment.likes)
  comment: BlogComment;

  @ManyToOne(() => User, (user) => user.likedComments)
  user: User;

  @Column()
  likedAt: Date;
}
