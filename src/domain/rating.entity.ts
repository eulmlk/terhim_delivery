import { PrimaryGeneratedColumn, Column, ManyToOne, Entity } from 'typeorm';
import { User } from './user.entity';
import { Menu } from './menu.entity';
import { Min, Max } from 'class-validator';

@Entity()
export class Rating {
  @PrimaryGeneratedColumn('uuid') // Auto-generated UUID primary key
  id: string;

  @ManyToOne(() => User)
  ratedBy: User;

  @Column()
  @Min(1)
  @Max(5)
  rating: number;

  @ManyToOne(() => Menu)
  ratedMenu: Menu;
}
