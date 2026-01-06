import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  UseGuards,
  Post,
  Req,
  HttpCode,
} from '@nestjs/common';
import { DriverService } from './driver.service';
import { JwtAuthGuard } from 'src/jwt/jwt.guard';
import { RolesGuard } from 'src/jwt/role.guard';
import { Roles } from 'src/jwt/role.decorator';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UpdateLocationDto } from './dto/update-location.dto';
import { DriverLoginDto } from './dto/driver-login.dto';
import { appendFile } from 'fs/promises';
import { ApiResponse } from 'src/common/response.wrapper';
import { UpdateStatusDto } from './dto/update-status.dto';

@ApiTags('Drivers')
@Controller('drivers')
export class DriverController {
  constructor(private readonly driverService: DriverService) {}

  @Post('login')
  @HttpCode(200)
  async login(@Body() loginDto: DriverLoginDto) {
    return new ApiResponse(
      'Login successful',
      200,
      await this.driverService.login(loginDto),
    );
  }

  // View pending orders
  @ApiBearerAuth('token')
  @Get('orders/pending')
  @UseGuards(JwtAuthGuard, new RolesGuard('driver'))
  @Roles('driver')
  async viewPendingOrders() {
    return new ApiResponse(
      'Successfully fetched pending orders',
      200,
      await this.driverService.getPendingOrders(),
    );
  }

  // View picked-up (accepted) orders
  @ApiBearerAuth('token')
  @Get('orders/picked-up')
  @UseGuards(JwtAuthGuard, new RolesGuard('driver'))
  @Roles('driver')
  async viewPickedUpOrders(@Req() req: Request) {
    const driverId = req['user']['id'] || '';
    return new ApiResponse(
      'Successfully fetched picked-up orders',
      200,
      await this.driverService.getPickedUpOrders(driverId),
    );
  }

  // Accept or reject an order
  @ApiBearerAuth('token')
  @Patch('orders/:id/status')
  @UseGuards(JwtAuthGuard, new RolesGuard('driver'))
  @Roles('driver')
  async updateOrderStatus(
    @Req() req: Request,
    @Param('id') orderId: string,
    @Body() updateStatusDto: UpdateStatusDto,
  ) {
    const driverId = req['user']['id'] || '';
    return new ApiResponse(
      'Successfully updated order status',
      200,
      await this.driverService.updateOrderStatus(
        orderId,
        updateStatusDto.status,
        driverId,
      ),
    );
  }

  // Mark an order as completed
  @ApiBearerAuth('token')
  @Patch('orders/:id/complete')
  @UseGuards(JwtAuthGuard, new RolesGuard('driver'))
  @Roles('driver')
  async markOrderAsCompleted(
    @Req() req: Request,
    @Param('id') orderId: string,
  ) {
    const driverId = req['user']['id'] || '';
    return new ApiResponse(
      'Successfully marked order as completed',
      200,
      await this.driverService.markOrderAsCompleted(orderId, driverId),
    );
  }
}
