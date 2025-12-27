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
} from 'typeorm';
import { Order } from './order.entity';
import { Menu } from './menu.entity';
import { Payment } from './payment.entity';
import { Rating } from './rating.entity';
import { DriverLocation } from './driver-location.entity';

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

  @Column({ nullable: true }) // Optional field for user's profile picture
  profilePicture?: string;

  @CreateDateColumn() // Date and time when the user was created
  createdAt: Date;

  @UpdateDateColumn() // Date and time when the user was last updated
  updatedAt: Date;

  @OneToMany(() => Order, (order) => order.user)
  orders: Order[];

  @ManyToMany(() => Menu, (menu) => menu.likedBy)
  @JoinTable() // This creates a join table to store the relationship between orders and menus
  likedMenus: Menu[];

  @OneToMany(() => Payment, (payment) => payment.payer)
  paymentsMade: Payment[];

  @OneToMany(() => Payment, (payment) => payment.recipient)
  paymentsReceived: Payment[];

  @OneToMany(() => Rating, (rating) => rating.ratedBy)
  ratings: Rating[];

  @OneToOne(() => DriverLocation, (driverLocation) => driverLocation.driver)
  location: DriverLocation;
}
