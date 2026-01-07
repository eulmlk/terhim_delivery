import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  ManyToMany,
  OneToMany,
} from 'typeorm';
import { Restaurant } from './restaurant.entity';
import { Order } from './order.entity';
import { User } from './user.entity';
import { Rating } from './rating.entity';

@Entity()
export class Menu {
  @PrimaryGeneratedColumn('uuid') // Auto-generated UUID primary key
  id: string;

  @Column()
  name: string;

  @Column()
  description: string;

  @Column('decimal', { precision: 10, scale: 2 }) // To handle prices
  price: number;

  @Column({ nullable: true }) // Optional field for menu category
  category?: string;

  @Column({ nullable: true }) // Optional field for user's profile picture
  image?: string;

  @ManyToOne(() => Restaurant, (restaurant) => restaurant.menus, {
    onDelete: 'CASCADE',
  })
  restaurant: Restaurant;

  // The reverse side of the many-to-many relationship with User
  @ManyToMany(() => User, (user) => user.likedMenus)
  likedBy: User[];

  @OneToMany(() => Rating, (rating) => rating.ratedMenu)
  ratings: Rating[];
}
