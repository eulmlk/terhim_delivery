import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  ManyToMany,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Restaurant } from './restaurant.entity';
import { User } from './user.entity';
import { Rating } from './rating.entity';
import { Discount } from './discount.entity';
import { Expose } from 'class-transformer';

@Entity()
export class Menu {
  @PrimaryGeneratedColumn('uuid') // Auto-generated UUID primary key
  id: string;

  @Column()
  name: string;

  @Column()
  description: string;

  @Column('decimal', { precision: 10, scale: 2 }) // To handle prices
  price: number;

  @OneToOne(() => Discount, (discount) => discount.menu) // One-to-one relationship with Discount
  discount: Discount;

  @Column({ nullable: true }) // Optional field for menu category
  category?: string;

  @Column({ nullable: true }) // Optional field for user's profile picture
  image?: string;

  @ManyToOne(() => Restaurant, (restaurant) => restaurant.menus, {
    onDelete: 'CASCADE',
  })
  restaurant: Restaurant;

  // The reverse side of the many-to-many relationship with User
  @ManyToMany(() => User, (user) => user.likedMenus)
  likedBy: User[];

  @OneToMany(() => Rating, (rating) => rating.ratedMenu)
  ratings: Rating[];

  // Getter to calculate the effective price of the menu
  @Expose({ name: 'effectivePrice' })
  get effectivePrice(): number {
    let finalPrice = this.price;

    // Check if the Menu has a discount
    if (this.discount) {
      const now = new Date();
      if (this.discount.startDate <= now && this.discount.endDate >= now) {
        if (this.discount.type === 'percent') {
          finalPrice -= (this.discount.value / 100) * this.price;
        } else if (this.discount.type === 'flat') {
          finalPrice -= this.discount.value;
        }
      }
    }

    // Ensure the final price does not go below zero
    return Math.max(finalPrice, 0);
  }
}
