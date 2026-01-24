import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateDiscountDto } from './dto/create-discount.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Discount } from 'src/domain/discount.entity';
import { LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { User } from 'src/domain/user.entity';
import { Menu } from 'src/domain/menu.entity';
import { validate as isValidUUID } from 'uuid';
import { MenuIdsDto } from './dto/menu-ids.dto';
import { UpdateDiscountDto } from './dto/update-discount.dto';

@Injectable()
export class DiscountService {
  constructor(
    @InjectRepository(Discount)
    private readonly discountRepository: Repository<Discount>,
    @InjectRepository(Menu)
    private readonly menuRepository: Repository<Menu>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createDiscount(
    createDiscountDto: CreateDiscountDto,
  ): Promise<Discount> {
    const startDate = new Date(createDiscountDto.startDate);
    const endDate = new Date(createDiscountDto.endDate);

    if (Number.isNaN(startDate.getTime())) {
      throw new BadRequestException('Invalid start date');
    }

    if (Number.isNaN(endDate.getTime())) {
      throw new BadRequestException('Invalid end date');
    }

    if (startDate > endDate) {
      throw new BadRequestException('Start date must be before end date');
    }

    const discount = this.discountRepository.create({
      name: createDiscountDto.name,
      value: createDiscountDto.value,
      type: createDiscountDto.type,
      startDate: createDiscountDto.startDate,
      endDate: createDiscountDto.endDate,
    });

    return await this.discountRepository.save(discount);
  }

  async deleteDiscount(discountId: string) {
    if (!isValidUUID(discountId)) {
      throw new BadRequestException('Invalid discount ID');
    }

    const discount = await this.discountRepository.findOne({
      where: { id: discountId },
    });

    if (!discount) {
      throw new NotFoundException('Discount not found');
    }

    await this.discountRepository.delete(discountId);
  }

  async getAllDiscounts() {
    return await this.discountRepository.find();
  }

  async getDiscountById(discountId: string) {
    if (!isValidUUID(discountId)) {
      throw new BadRequestException('Invalid discount ID');
    }

    const discount = await this.discountRepository.findOne({
      where: { id: discountId },
    });

    if (!discount) {
      throw new NotFoundException('Discount not found');
    }

    return discount;
  }

  async getActiveDiscounts() {
    const now = new Date();
    return await this.discountRepository.find({
      where: { startDate: LessThanOrEqual(now), endDate: MoreThanOrEqual(now) },
    });
  }

  async addDiscountToMenu(
    discountId: string,
    addDiscountToMenuDto: MenuIdsDto,
  ) {
    if (!isValidUUID(discountId)) {
      throw new BadRequestException('Invalid discount ID');
    }

    const discount = await this.discountRepository.findOne({
      where: { id: discountId },
    });

    if (!discount) {
      throw new NotFoundException('Discount not found');
    }

    if (addDiscountToMenuDto.menuIds.length === 0) {
      throw new BadRequestException('No menu IDs provided');
    }

    for (const menuId of addDiscountToMenuDto.menuIds) {
      if (!isValidUUID(menuId)) {
        throw new BadRequestException('Invalid menu ID: ' + menuId);
      }

      const menu = await this.menuRepository.findOne({
        where: { id: menuId },
      });

      if (!menu) {
        throw new NotFoundException('Menu not found: ' + menuId);
      }

      menu.discount = discount;
      await this.menuRepository.save(menu);
    }

    return await this.discountRepository.findOne({
      where: { id: discountId },
      relations: ['menus'],
    });
  }

  async getMenusWithDiscount(discountId: string) {
    if (!isValidUUID(discountId)) {
      throw new BadRequestException('Invalid discount ID');
    }

    const discount = await this.discountRepository.findOne({
      where: { id: discountId },
    });

    if (!discount) {
      throw new NotFoundException('Discount not found');
    }

    return await this.menuRepository.find({
      where: { discount: { id: discountId } },
    });
  }

  async updateDiscount(
    discountId: string,
    updateDiscountDto: UpdateDiscountDto,
  ) {
    if (!isValidUUID(discountId)) {
      throw new BadRequestException('Invalid discount ID');
    }

    const discount = await this.discountRepository.findOne({
      where: { id: discountId },
    });

    if (!discount) {
      throw new NotFoundException('Discount not found');
    }

    discount.name = updateDiscountDto.name || discount.name;
    discount.value = updateDiscountDto.value || discount.value;
    discount.type = updateDiscountDto.type || discount.type;
    discount.startDate = updateDiscountDto.startDate || discount.startDate;
    discount.endDate = updateDiscountDto.endDate || discount.endDate;

    return await this.discountRepository.save(discount);
  }

  async removeDiscountsFromMenu(discountId: string, menuIds: MenuIdsDto) {
    if (!isValidUUID(discountId)) {
      throw new BadRequestException('Invalid discount ID');
    }

    const discount = await this.discountRepository.findOne({
      where: { id: discountId },
    });

    if (!discount) {
      throw new NotFoundException('Discount not found');
    }

    menuIds.menuIds.forEach(async (menuId) => {
      if (!isValidUUID(menuId)) {
        throw new BadRequestException('Invalid menu ID: ' + menuId);
      }

      const menu = await this.menuRepository.findOne({
        where: { id: menuId },
      });

      if (!menu) {
        throw new NotFoundException('Menu not found: ' + menuId);
      }

      menu.discount = null;
      await this.menuRepository.save(menu);
    });

    return await this.discountRepository.findOne({
      where: { id: discountId },
      relations: ['menus'],
    });
  }
}
