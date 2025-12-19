import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
  OneToMany,
} from 'typeorm';
import { Order } from './order.entity';

@Entity('users') // Table name in the database
@Unique(['phoneNumber', 'role']) // Composite unique constraint
export class User {
  @PrimaryGeneratedColumn('uuid') // Auto-generated UUID primary key
  id: string;

  @Column() // User's first name
  firstName: string;

  @Column() // User's last name
  lastName: string;

  @Column() // User's gender
  gender: string;

  @Column({ length: 15 }) // User's phone number
  phoneNumber: string;

  @Column() // User's role
  role: string; // 'client', 'driver', or 'admin'

  @Column({ nullable: true }) // Optional field for user's email
  email?: string;

  @CreateDateColumn() // Date and time when the user was created
  createdAt: Date;

  @UpdateDateColumn() // Date and time when the user was last updated
  updatedAt: Date;

  @OneToMany(() => Order, (order) => order.user)
  orders: Order[];
}
