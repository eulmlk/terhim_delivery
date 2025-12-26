import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinTable,
  OneToMany,
} from 'typeorm';
import { User } from './user.entity';
import { Menu } from './menu.entity'; // Import the Menu entity
import { OrderItem } from './order-item.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid') // Auto-generated UUID primary key
  id: string;

  @Column()
  status: string; // 'pending', 'accepted', 'rejected', 'completed', 'cancelled'

  @Column('timestamp', { default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column()
  address: string;

  @ManyToOne(() => User, (user) => user.orders, { onDelete: 'CASCADE' })
  user: User;

  // Many-to-many relationship with Menu (Join table created automatically)
  @OneToMany(() => OrderItem, (orderItem) => orderItem.order, { cascade: true })
  @JoinTable() // This creates a join table to store the relationship between orders and menus
  items: OrderItem[];
}
