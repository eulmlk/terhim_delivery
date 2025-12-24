import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  ManyToMany,
} from 'typeorm';
import { Restaurant } from './restaurant.entity';
import { Order } from './order.entity';
import { User } from './user.entity';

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

  @Column({ nullable: true }) // Optional field for user's profile picture
  image?: string;

  @ManyToOne(() => Restaurant, (restaurant) => restaurant.menus, {
    onDelete: 'CASCADE',
  })
  restaurant: Restaurant;

  // The reverse side of the many-to-many relationship with Order
  @ManyToMany(() => Order, (order) => order.menuItems)
  orders: Order[];

  // The reverse side of the many-to-many relationship with User
  @ManyToMany(() => User, (user) => user.likedMenus)
  likedBy: User[];
}
