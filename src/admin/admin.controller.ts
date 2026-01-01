import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Put,
  Delete,
  HttpCode,
  UseGuards,
  BadRequestException,
  Headers,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { User } from 'src/domain/user.entity';
import { CreateDriverDto } from './dto/create-driver.dto';
import { ApiResponse as ResponseWrapper } from 'src/common/response.wrapper';
import { UpdateDriverDto } from './dto/update-driver.dto';
import { LoginDto } from './dto/admin-login.dto';
import { JwtAuthGuard } from 'src/jwt/jwt.guard';
import { RolesGuard } from 'src/jwt/role.guard';
import { Roles } from 'src/jwt/role.decorator';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('drivers')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  async getAllDrivers(): Promise<ResponseWrapper<User[]>> {
    const drivers = await this.adminService.getAllDrivers();
    return new ResponseWrapper('Drivers retrieved successfully', 200, drivers);
  }

  @Get('drivers/:id')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  async getDriverById(@Param('id') id: string): Promise<ResponseWrapper<User>> {
    const driver = await this.adminService.getDriverById(id);
    return new ResponseWrapper('Driver retrieved successfully', 200, driver);
  }

  @Post('drivers')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  async createDriver(
    @Body() driverData: CreateDriverDto,
  ): Promise<ResponseWrapper<User>> {
    const newDriver = await this.adminService.createDriver(driverData);
    return new ResponseWrapper('Driver created successfully', 201, newDriver);
  }

  @Put('drivers/:id')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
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
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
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

  @Post('tokens/refresh')
  @HttpCode(200)
  async refreshToken(
    @Headers() headers: any,
  ): Promise<ResponseWrapper<{ accessToken: string }>> {
    const authHeader = headers['authorization'];
    const token = this.extractBearerToken(authHeader);
    return new ResponseWrapper(
      'Token refreshed successfully',
      200,
      await this.adminService.refreshToken(token),
    );
  }

  private extractBearerToken(authHeader: string): string {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new BadRequestException('Invalid Authorization Header');
    }

    return authHeader.split(' ')[1]; // Extract the token
  }
}
