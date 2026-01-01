import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  ManyToOne,
} from 'typeorm';
import { Menu } from './menu.entity';
import { User } from './user.entity';
import { Order } from './order.entity';

@Entity()
export class Activity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.activities)
  user: User;

  @Column()
  action: string;

  @ManyToOne(() => Order, (order) => order.activities)
  order: Order;

  @Column()
  performedAt: Date;
}
