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

  @Column({ unique: true }) // User's username
  username: string;

  @Column({ unique: true, length: 15 }) // User's phone number
  phone_number: string;

  @Column({ type: 'enum', enum: ['driver', 'client', 'admin'] }) // User's role
  role: 'driver' | 'client' | 'admin';

  @Column({ nullable: true }) // Optional field for hashed password
  password?: string;

  @CreateDateColumn() // Date and time when the user was created
  created_at: Date;

  @UpdateDateColumn() // Date and time when the user was last updated
  updated_at: Date;
}
