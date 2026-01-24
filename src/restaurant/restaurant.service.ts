import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';
import { Restaurant } from 'src/domain/restaurant.entity';
import { validate as isValidUUID } from 'uuid';
import { Menu } from 'src/domain/menu.entity';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { CloudService } from 'src/cloud/cloud.service';

@Injectable()
export class RestaurantService {
  constructor(
    @InjectRepository(Restaurant)
    private readonly restaurantRepository: Repository<Restaurant>,
    @InjectRepository(Menu)
    private readonly menuRepository: Repository<Menu>,
    private readonly cloudService: CloudService,
  ) {}

  async getAllRestaurants(
    page: number = 1, // Default page is 1
    limit: number = 10, // Default limit is 10
  ): Promise<Restaurant[]> {
    // Calculate skip based on the page and limit
    const skip = (page - 1) * limit;

    return this.restaurantRepository.find({
      skip,
      take: limit,
    });
  }

  async getRestaurant(id: string): Promise<Restaurant> {
    // Validate that the ID is a valid UUID (v4, the default)
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid restaurant UUID');
    }

    const restaurant = await this.restaurantRepository.findOne({
      where: { id },
    });
    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    return restaurant;
  }

  async addRestaurant(
    createRestaurantDto: CreateRestaurantDto,
  ): Promise<Restaurant> {
    const restaurant = this.restaurantRepository.create(createRestaurantDto);
    return this.restaurantRepository.save(restaurant);
  }

  async updateRestaurant(
    id: string,
    updateRestaurantDto: UpdateRestaurantDto,
  ): Promise<Restaurant | null> {
    // Ensure the ID is valid UUID
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid restaurant UUID');
    }

    const restaurant = await this.restaurantRepository.findOne({
      where: { id },
    });
    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    Object.assign(restaurant, updateRestaurantDto);
    return this.restaurantRepository.save(restaurant);
  }

  async deleteRestaurant(id: string): Promise<void> {
    // Ensure the ID is valid UUID
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid restaurant UUID');
    }

    const restaurant = await this.restaurantRepository.findOne({
      where: { id },
    });
    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    await this.restaurantRepository.delete(id);
  }

  async getMenusByRestaurant(
    restaurantId: string,
    page: number = 1, // Default page is 1
    limit: number = 10, // Default limit is 10
  ): Promise<Menu[]> {
    if (Number.isNaN(page)) {
      throw new BadRequestException('Invalid page number');
    }

    if (Number.isNaN(limit)) {
      throw new BadRequestException('Invalid limit number');
    }

    if (page < 1) {
      throw new BadRequestException('Page number must be greater than 0');
    }

    if (limit < 1) {
      throw new BadRequestException('Limit must be greater than 0');
    }

    // Validate restaurantId
    if (!isValidUUID(restaurantId)) {
      throw new BadRequestException('Invalid restaurant UUID');
    }

    const restaurant = await this.restaurantRepository.findOne({
      where: { id: restaurantId },
      relations: ['menus'],
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    if (Number.isNaN(page)) {
      throw new BadRequestException('Invalid page number');
    }

    if (Number.isNaN(limit)) {
      throw new BadRequestException('Invalid limit number');
    }

    if (page < 1) {
      throw new BadRequestException('Page number must be greater than 0');
    }

    if (limit < 1) {
      throw new BadRequestException('Limit must be greater than 0');
    }

    // Pagination
    const skip = (page - 1) * limit;

    return this.menuRepository.find({
      where: { restaurant: { id: restaurantId } },
      skip,
      take: limit,
      relations: ['restaurant'],
    });
  }

  async getMenu(restaurantId: string, menuId: string): Promise<Menu> {
    // Validate IDs
    if (!isValidUUID(restaurantId)) {
      throw new BadRequestException('Invalid restaurant UUID');
    }

    if (!isValidUUID(menuId)) {
      throw new BadRequestException('Invalid menu UUID');
    }

    const menu = await this.menuRepository.findOne({
      where: { id: menuId, restaurant: { id: restaurantId } },
      relations: ['restaurant'],
    });

    if (!menu) {
      throw new NotFoundException('Menu not found');
    }

    return menu;
  }

  async addMenu(
    restaurantId: string,
    createMenuDto: CreateMenuDto,
    image: Express.Multer.File,
  ): Promise<Menu> {
    // Validate restaurantId
    if (!isValidUUID(restaurantId)) {
      throw new BadRequestException('Invalid restaurant UUID');
    }

    const restaurant = await this.restaurantRepository.findOne({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    // Create menu and save it to generate the ID
    const menu = this.menuRepository.create({ ...createMenuDto, restaurant });
    const savedMenu = await this.menuRepository.save(menu); // ID is generated here

    // Upload the image if provided
    if (image) {
      const uploadResult = await this.cloudService.uploadMedia(
        image.buffer,
        `menu_images/${savedMenu.id}`, // Use the generated ID
      );

      savedMenu.image = uploadResult.secure_url; // Update the menu with the image URL
      await this.menuRepository.save(savedMenu); // Save the updated menu
    }

    return savedMenu;
  }

  async updateMenu(
    restaurantId: string,
    menuId: string,
    updateMenuDto: UpdateMenuDto,
    image: Express.Multer.File,
  ): Promise<Menu> {
    // Validate IDs
    if (!isValidUUID(restaurantId)) {
      throw new BadRequestException('Invalid restaurant UUID');
    }

    if (!isValidUUID(menuId)) {
      throw new BadRequestException('Invalid menu UUID');
    }

    const menu = await this.menuRepository.findOne({
      where: { id: menuId, restaurant: { id: restaurantId } },
      relations: ['restaurant'],
    });

    if (!menu) {
      throw new NotFoundException('Menu not found');
    }

    Object.assign(menu, updateMenuDto);
    let imageUrl: string | null = null;

    if (image) {
      const uploadResult = await this.cloudService.uploadMedia(
        image.buffer,
        `menu_images/${menu.id}`,
      );

      imageUrl = uploadResult.secure_url;
      menu.image = imageUrl;
    }

    return this.menuRepository.save(menu);
  }

  async deleteMenu(restaurantId: string, menuId: string): Promise<void> {
    // Validate IDs
    if (!isValidUUID(restaurantId)) {
      throw new BadRequestException('Invalid restaurant UUID');
    }

    if (!isValidUUID(menuId)) {
      throw new BadRequestException('Invalid menu UUID');
    }

    const menu = await this.menuRepository.findOne({
      where: { id: menuId, restaurant: { id: restaurantId } },
    });

    if (!menu) {
      throw new NotFoundException('Menu not found');
    }

    await this.menuRepository.remove(menu);
  }
}
