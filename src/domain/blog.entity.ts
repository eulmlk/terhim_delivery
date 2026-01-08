import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from './user.entity';
import { BlogLike } from './blog-like.entity';
import { BlogComment } from './blog-comment.entity';
import { BlogView } from './blog-view.entity';
import { Expose } from 'class-transformer';

@Entity('blogs')
export class Blog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.blogs)
  user: User;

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

  @Expose()
  get likesCount(): number {
    return this.likes?.length || 0;
  }

  @Expose()
  get commentsCount(): number {
    return this.comments?.length || 0;
  }

  @Expose()
  get viewsCount(): number {
    return this.views?.length || 0;
  }

  @Expose({ name: 'popularity' })
  get popularity(): number {
    return this.likesCount + this.commentsCount + this.viewsCount;
  }
}
