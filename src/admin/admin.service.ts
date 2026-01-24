import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Admin } from 'src/domain/admin.entity';
import { User } from 'src/domain/user.entity';
import { Repository } from 'typeorm';
import { CreateDriverDto } from './dto/create-driver.dto';
import { validate as isValidUUID } from 'uuid';
import { UpdateDriverDto } from './dto/update-driver.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from 'src/jwt/jwt.service';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin)
    private adminRepository: Repository<Admin>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async createAdmin(username: string, password: string): Promise<void> {
    const admin = await this.adminRepository.find();

    if (admin.length > 0) {
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newAdmin = await this.adminRepository.create({
      username,
      password: hashedPassword,
    });

    await this.adminRepository.save(newAdmin);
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
    const driver = await this.userRepository.findOneBy({
      phoneNumber: driverData.phoneNumber,
      role: 'driver',
    });

    if (driver) {
      throw new BadRequestException(
        'Driver with this phone number already exists',
      );
    }

    const newDriver = this.userRepository.create(driverData);
    newDriver.role = 'driver';

    return this.userRepository.save(newDriver);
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

  async login(
    username: string,
    password: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const admin = await this.adminRepository.findOneBy({ username });

    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate a JWT token using your custom JwtService
    const payload = { username: admin.username, id: admin.id };

    const refreshToken = this.jwtService.generateToken(payload, 'refresh');
    const accessToken = this.jwtService.generateToken(payload, 'admin-access');

    return { accessToken, refreshToken };
  }

  async refreshToken(refreshToken: string): Promise<{
    accessToken: string;
  }> {
    const payload = await this.jwtService.validateToken(
      refreshToken,
      'refresh',
    );

    if (!payload) {
      throw new UnauthorizedException('Invalid token');
    }

    if (!payload.username || !payload.id) {
      throw new UnauthorizedException('Invalid token');
    }

    const newPayload = { username: payload.username, id: payload.id };

    const accessToken = this.jwtService.generateToken(
      newPayload,
      'admin-access',
    );

    return { accessToken };
  }
}
