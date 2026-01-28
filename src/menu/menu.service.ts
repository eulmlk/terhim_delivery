import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Menu } from 'src/domain/menu.entity';
import { User } from 'src/domain/user.entity';
import { Like, Repository } from 'typeorm';
import { validate as isValidUUID } from 'uuid';
import { MenuRatingDto } from './dto/menu-rating.dto';
import { Rating } from 'src/domain/rating.entity';

@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Menu)
    private readonly menuRepository: Repository<Menu>,
    @InjectRepository(Rating)
    private readonly ratingRepository: Repository<Rating>,
  ) {}

  async getAllMenus(
    name: string,
    category: string,
    page: number,
    limit: number,
  ) {
    // Validate page and limit
    if (Number.isNaN(page)) {
      throw new BadRequestException('Page query parameter is required.');
    }

    if (Number.isNaN(limit)) {
      throw new BadRequestException('Limit query parameter is required.');
    }

    if (page < 1) {
      throw new BadRequestException(
        'Page query parameter must be greater than 0.',
      );
    }

    if (limit < 1) {
      throw new BadRequestException(
        'Limit query parameter must be greater than 0.',
      );
    }

    // Build the query dynamically
    const queryConditions: any = {};

    if (name && name.trim() !== '') {
      queryConditions.name = Like(`%${name}%`);
    }

    if (category && category.trim() !== '') {
      queryConditions.category = Like(`%${category}%`);
    }

    const menuCount = await this.menuRepository.count({
      where: queryConditions,
    });

    const menus = await this.menuRepository.find({
      where: queryConditions,
      relations: ['restaurant', 'discount'],
      take: limit,
      skip: (page - 1) * limit,
    });

    return {
      data: menus,
      page,
      limit,
      total: menuCount,
    };
  }

  async getMenuById(id: string) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid menu id.');
    }

    const menu = await this.menuRepository.findOne({
      where: { id },
      relations: ['restaurant', 'discount'],
    });

    if (!menu) {
      throw new NotFoundException('Menu not found.');
    }

    return menu;
  }

  async addFavourate(id: string, userId: any) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid menu id.');
    }

    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user id.');
    }

    const menu = await this.menuRepository.findOne({ where: { id } });
    if (!menu) {
      throw new NotFoundException('Menu not found.');
    }

    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['likedMenus'],
    });

    if (user.likedMenus.some((likedMenu) => likedMenu.id === menu.id)) {
      return; // User already likes this menu, do nothing
    }

    user.likedMenus.push(menu);
    await this.userRepository.save(user);
  }

  async removeFavourate(id: string, userId: any) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid menu id.');
    }

    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user id.');
    }

    const menu = await this.menuRepository.findOne({ where: { id } });
    if (!menu) {
      throw new NotFoundException('Menu not found.');
    }

    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['likedMenus'],
    });

    user.likedMenus = user.likedMenus.filter(
      (likedMenu) => likedMenu.id !== menu.id,
    );

    await this.userRepository.save(user);
  }

  async getFavourates(userId: any) {
    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user id.');
    }

    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['likedMenus'],
    });

    return user.likedMenus;
  }

  async getRatings(id: string, userId: string) {
    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user id.');
    }

    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid menu id.');
    }

    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['ratings'],
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    const menu = await this.menuRepository.findOne({
      where: { id },
      relations: ['ratings', 'discount'],
    });

    if (!menu) {
      throw new NotFoundException('Menu not found.');
    }

    const rating = await this.ratingRepository.findOne({
      where: { ratedBy: { id: userId }, ratedMenu: { id } },
    });

    return rating;
  }

  async getAllRatings(id: string) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid menu id.');
    }

    const menu = await this.menuRepository.findOne({
      where: { id },
      relations: ['ratings'],
    });

    if (!menu) {
      throw new NotFoundException('Menu not found.');
    }

    const ratings = await this.ratingRepository.find({
      where: { ratedMenu: { id } },
      relations: ['ratedBy'],
    });

    return ratings;
  }

  async updateRating(
    id: string,
    ratingId: string,
    userId: string,
    ratingDto: MenuRatingDto,
  ) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid menu id.');
    }

    if (!isValidUUID(ratingId)) {
      throw new BadRequestException('Invalid rating id.');
    }

    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user id.');
    }

    const rating = await this.ratingRepository.findOne({
      where: { id: ratingId, ratedMenu: { id } },
    });

    if (!rating) {
      throw new NotFoundException('Rating not found.');
    }

    if (rating.ratedMenu.id !== id) {
      throw new BadRequestException('Rating does not belong to menu.');
    }

    if (rating.ratedBy.id !== userId) {
      throw new BadRequestException('Rating does not belong to user.');
    }

    if (rating.rating === Number(ratingDto.rating)) {
      return; // No changes
    }

    rating.rating = Number(ratingDto.rating);
    await this.ratingRepository.save(rating);
  }

  async rateMenu(id: string, userId: any, ratingDto: MenuRatingDto) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid menu id.');
    }

    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user id.');
    }

    const menu = await this.menuRepository.findOne({ where: { id } });
    if (!menu) {
      throw new NotFoundException('Menu not found.');
    }

    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['ratings'],
    });

    const existingRating = this.ratingRepository.findOne({
      where: { ratedBy: { id: userId }, ratedMenu: { id } },
    });

    if (existingRating) {
      throw new BadRequestException('User has already rated this menu.');
    }

    const newRating = new Rating();
    newRating.rating = Number(ratingDto.rating);
    newRating.ratedBy = user;
    newRating.ratedMenu = menu;

    await this.ratingRepository.save(newRating);
  }

  async deleteRating(id: string, ratingId: string, userId: any) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid menu id.');
    }

    if (!isValidUUID(ratingId)) {
      throw new BadRequestException('Invalid rating id.');
    }

    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user id.');
    }

    const rating = await this.ratingRepository.findOne({
      where: { id: ratingId, ratedMenu: { id } },
    });

    if (!rating) {
      throw new NotFoundException('Rating not found.');
    }

    if (rating.ratedBy.id !== userId) {
      throw new BadRequestException('Rating does not belong to user.');
    }

    this.ratingRepository.delete(ratingId);
  }
}
