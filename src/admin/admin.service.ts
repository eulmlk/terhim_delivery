import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Admin } from 'src/domain/admin.entity';
import { User } from 'src/domain/user.entity';
import { Repository } from 'typeorm';
import { CreateDriverDto } from './dto/create-driver.dto';
import { validate as isValidUUID } from 'uuid';
import { UpdateDriverDto } from './dto/update-driver.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin)
    private adminRepository: Repository<Admin>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async createAdmin(username: string, password: string): Promise<void> {
    const admin = await this.adminRepository.find();

    if (admin.length > 0) {
      return;
    }

    await this.adminRepository.create({ username, password });
  }

  async getAllDrivers(): Promise<User[]> {
    return this.userRepository.find({ where: { role: 'driver' } });
  }

  async getDriverById(id: string): Promise<User> {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid UUID');
    }

    const driver = await this.userRepository.findOneBy({ id });

    if (!driver || driver.role !== 'driver') {
      throw new NotFoundException('Driver not found');
    }

    return driver;
  }

  async createDriver(driverData: CreateDriverDto): Promise<User> {
    const driver = this.userRepository.create(driverData);
    driver.role = 'driver';
    return this.userRepository.save(driver);
  }

  async updateDriver(id: string, driverData: UpdateDriverDto): Promise<User> {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid UUID');
    }

    const driver = await this.userRepository.findOneBy({ id });
    if (!driver || driver.role !== 'driver') {
      throw new NotFoundException('Driver not found');
    }

    await this.userRepository.update(id, driverData);

    return await this.userRepository.findOneBy({ id });
  }

  async deleteDriver(id: string): Promise<void> {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid UUID');
    }

    const driver = await this.userRepository.findOneBy({ id });
    if (!driver || driver.role !== 'driver') {
      throw new NotFoundException('Driver not found');
    }

    await this.userRepository.delete(id);
  }
}
