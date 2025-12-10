import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('users') // Table name in the database
export class User {
  @PrimaryGeneratedColumn('uuid') // Auto-generated UUID primary key
  id: string;

  @Column() // User's first name
  firstName: string;

  @Column() // User's last name
  lastName: string;

  @Column() // User's gender
  gender: string;

  @Column({ unique: true, length: 15 }) // User's phone number
  phoneNumber: string;

  @Column({ nullable: true }) // Optional field for user's email
  email?: string;

  @CreateDateColumn() // Date and time when the user was created
  createdAt: Date;

  @UpdateDateColumn() // Date and time when the user was last updated
  updatedAt: Date;
}
