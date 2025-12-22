import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Menu } from 'src/domain/menu.entity';
import { User } from 'src/domain/user.entity';
import { Repository } from 'typeorm';
import { validate as isValidUUID } from 'uuid';

@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Menu)
    private readonly menuRepository: Repository<Menu>,
  ) {}

  async getAllMenus(page: number, limit: number) {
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

    console.log('getAllMenus', page, limit);
    const menuCount = await this.menuRepository.count();
    const menus = await this.menuRepository.find({
      relations: ['restaurant'],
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
      relations: ['restaurant'],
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
}
