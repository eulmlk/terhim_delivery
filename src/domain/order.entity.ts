import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinTable,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { User } from './user.entity';
import { OrderItem } from './order-item.entity';
import { Payment } from './payment.entity';
import { Expose } from 'class-transformer';
import { Activity } from './activity.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid') // Auto-generated UUID primary key
  id: string;

  @Column()
  status: string; // 'pending', 'accepted', 'rejected', 'completed', 'cancelled'

  @Column('timestamp', { default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column('timestamp', { nullable: true })
  respondedAt?: Date;

  @Column('timestamp', { nullable: true })
  deliveredAt?: Date;

  @Column()
  address: string;

  @Column()
  paymentMethod: string;

  @OneToOne(() => Payment, (payment) => payment.order) // Sets up the inverse of the one-to-one relationship with Payment.
  payment: Payment;

  @ManyToOne(() => User, (user) => user.orders, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => User, (user) => user.ordersAsDriver, { onDelete: 'CASCADE' })
  driver: User;

  @OneToMany(() => OrderItem, (orderItem) => orderItem.order, { cascade: true })
  @JoinTable() // This creates a join table to store the relationship between orders and menus
  items: OrderItem[];

  @OneToMany(() => Activity, (activity) => activity.order)
  activities: Activity[];

  @Expose({ name: 'totalAmount' })
  get totalAmount(): number {
    return this.items?.reduce((sum, item) => sum + item.price, 0) || 0;
  }

  @Expose({ name: 'deliveryTime' })
  get deliveryTime(): number {
    if (!this.deliveredAt || !this.respondedAt) {
      return -1;
    }

    return this.deliveredAt.getTime() - this.respondedAt.getTime();
  }
}
