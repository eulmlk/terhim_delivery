import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Menu } from './menu.entity';

@Entity('discounts')
export class Discount {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string; // Description or name of the discount (e.g., "New Year Sale")

  @Column({ type: 'decimal' })
  value: number; // Discount value (e.g., 10 for a 10% discount or 5 for a flat $5 off)

  @Column({ type: 'enum', enum: ['percent', 'flat'] })
  type: 'percent' | 'flat'; // Discount type: percentage or flat rate

  @Column({ type: 'timestamp' })
  startDate: Date; // Start date of the discount

  @Column({ type: 'timestamp' })
  endDate: Date; // End date of the discount

  @ManyToOne(() => Menu, (menu) => menu.discount, { onDelete: 'CASCADE' })
  @JoinColumn()
  menu: Menu;
}
