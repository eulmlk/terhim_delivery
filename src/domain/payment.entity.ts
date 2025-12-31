import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  ManyToOne,
  OneToOne,
} from 'typeorm';
import { Menu } from './menu.entity';
import { User } from './user.entity';
import { Order } from './order.entity';

@Entity()
export class Payment {
  @PrimaryGeneratedColumn()
  id: string;

  @OneToOne(() => Order, (order) => order.payment)
  order: Order;

  @Column()
  status: string;

  @Column()
  paymentDate: Date;
}
