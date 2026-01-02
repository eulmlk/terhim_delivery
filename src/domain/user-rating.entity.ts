import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
  OneToMany,
  ManyToMany,
  JoinTable,
  OneToOne,
  ManyToOne,
} from 'typeorm';
import { Order } from './order.entity';
import { Menu } from './menu.entity';
import { Rating } from './rating.entity';
import { DriverLocation } from './driver-location.entity';
import { Activity } from './activity.entity';
import { User } from './user.entity';

@Entity('user_ratings') // Table name in the database
export class UserRating {
  @PrimaryGeneratedColumn('uuid') // Auto-generated UUID primary key
  id: string;

  @ManyToOne(() => User, (user) => user.ratingsMade)
  rater: User;

  @ManyToOne(() => User, (user) => user.ratingsReceived)
  ratee: User;

  @Column() // Rating value
  rating: number;

  @Column({ nullable: true }) // Optional comment
  comment?: string;

  @Column({ type: 'timestamp' }) // Date and time when the rating was created
  createdAt: Date;
}
