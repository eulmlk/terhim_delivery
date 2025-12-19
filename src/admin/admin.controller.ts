import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Put,
  Delete,
  HttpCode,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { User } from 'src/domain/user.entity';
import { CreateDriverDto } from './dto/create-driver.dto';
import { ApiResponse as ResponseWrapper } from 'src/common/response.wrapper';
import { UpdateDriverDto } from './dto/update-driver.dto';
import { LoginDto } from './dto/admin-login.dto';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('drivers')
  async getAllDrivers(): Promise<ResponseWrapper<User[]>> {
    const drivers = await this.adminService.getAllDrivers();
    return new ResponseWrapper('Drivers retrieved successfully', 200, drivers);
  }

  @Get('drivers/:id')
  async getDriverById(@Param('id') id: string): Promise<ResponseWrapper<User>> {
    const driver = await this.adminService.getDriverById(id);
    return new ResponseWrapper('Driver retrieved successfully', 200, driver);
  }

  @Post('drivers')
  async createDriver(
    @Body() driverData: CreateDriverDto,
  ): Promise<ResponseWrapper<User>> {
    const newDriver = await this.adminService.createDriver(driverData);
    return new ResponseWrapper('Driver created successfully', 201, newDriver);
  }

  @Put('drivers/:id')
  async updateDriver(
    @Param('id') id: string,
    @Body() driverData: UpdateDriverDto,
  ): Promise<ResponseWrapper<User>> {
    const updatedDriver = await this.adminService.updateDriver(id, driverData);
    return new ResponseWrapper(
      'Driver updated successfully',
      200,
      updatedDriver,
    );
  }

  @Delete('drivers/:id')
  @HttpCode(204)
  async deleteDriver(@Param('id') id: string): Promise<void> {
    await this.adminService.deleteDriver(id);
  }

  @Post('login')
  @HttpCode(200)
  async login(
    @Body() loginDto: LoginDto,
  ): Promise<ResponseWrapper<{ accessToken: string; refreshToken: string }>> {
    const token = await this.adminService.login(
      loginDto.username,
      loginDto.password,
    );

    return new ResponseWrapper('Login successful', 200, token);
  }
}
