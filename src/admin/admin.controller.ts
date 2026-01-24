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
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @ApiBearerAuth('token')
  @Get('drivers')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Retrieve a menu by ID',
    description: 'Fetch details of a specific menu by its ID in a restaurant.',
  })
  async getAllDrivers(): Promise<ResponseWrapper<User[]>> {
    const drivers = await this.adminService.getAllDrivers();
    return new ResponseWrapper('Drivers retrieved successfully', 200, drivers);
  }

  @ApiBearerAuth('token')
  @Get('drivers/:id')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Retrieve a menu by ID',
    description: 'Fetch details of a specific menu by its ID in a restaurant.',
  })
  async getDriverById(@Param('id') id: string): Promise<ResponseWrapper<User>> {
    const driver = await this.adminService.getDriverById(id);
    return new ResponseWrapper('Driver retrieved successfully', 200, driver);
  }

  @ApiBearerAuth('token')
  @Post('drivers')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Retrieve a menu by ID',
    description: 'Fetch details of a specific menu by its ID in a restaurant.',
  })
  async createDriver(
    @Body() driverData: CreateDriverDto,
  ): Promise<ResponseWrapper<User>> {
    const newDriver = await this.adminService.createDriver(driverData);
    return new ResponseWrapper('Driver created successfully', 201, newDriver);
  }

  @ApiBearerAuth('token')
  @Put('drivers/:id')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Retrieve a menu by ID',
    description: 'Fetch details of a specific menu by its ID in a restaurant.',
  })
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

  @ApiBearerAuth('token')
  @Delete('drivers/:id')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Retrieve a menu by ID',
    description: 'Fetch details of a specific menu by its ID in a restaurant.',
  })
  @HttpCode(204)
  async deleteDriver(@Param('id') id: string): Promise<void> {
    await this.adminService.deleteDriver(id);
  }

  @ApiBearerAuth('token')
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

  @ApiBearerAuth('token')
  @Post('tokens/refresh')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Retrieve a menu by ID',
    description: 'Fetch details of a specific menu by its ID in a restaurant.',
  })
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
