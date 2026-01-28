import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { Blog } from './blog.entity';

@Entity('admins')
export class Admin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToMany(() => Blog, (blog) => blog.user)
  blogs: Blog[];

  @Column()
  username: string;

  @Column()
  password: string;

  @UpdateDateColumn()
  lastUpdated: Date;
}
