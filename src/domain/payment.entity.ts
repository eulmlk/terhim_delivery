import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  ManyToOne,
} from 'typeorm';
import { Menu } from './menu.entity';
import { User } from './user.entity';

@Entity()
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.paymentsMade, { onDelete: 'CASCADE' })
  payer: User;

  @ManyToOne(() => User, (user) => user.paymentsReceived, {
    onDelete: 'CASCADE',
  })
  recipient: User;

  @Column()
  amount: number;

  @Column()
  paymentDate: Date;

  @Column()
  paymentMethod: string;
}
