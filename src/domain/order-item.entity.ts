import { Entity, PrimaryGeneratedColumn, ManyToOne, Column } from 'typeorm';
import { Order } from './order.entity';
import { Menu } from './menu.entity';
import { Exclude, Expose } from 'class-transformer';

@Entity()
export class OrderItem {
  @PrimaryGeneratedColumn()
  @Exclude()
  id: number;

  @ManyToOne(() => Order, (order) => order.items, { onDelete: 'CASCADE' })
  order: Order;

  @ManyToOne(() => Menu, { eager: true })
  menuItem: Menu;

  @Column()
  quantity: number;

  @Expose()
  get price(): number {
    return this.menuItem.effectivePrice * this.quantity;
  }
}
