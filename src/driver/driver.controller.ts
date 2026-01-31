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
  Query,
} from '@nestjs/common';
import { DriverService } from './driver.service';
import { JwtAuthGuard } from 'src/jwt/jwt.guard';
import { RolesGuard } from 'src/jwt/role.guard';
import { Roles } from 'src/jwt/role.decorator';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { DriverLoginDto } from './dto/driver-login.dto';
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
  @ApiQuery({ name: 'page', required: false, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page' })
  @ApiQuery({
    name: 'search',
    required: false,
    description:
      'Search query, it will be matched against the user name, menu item name and restaurant name',
  })
  async viewPendingOrders(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search: string = '',
  ) {
    return new ApiResponse(
      'Successfully fetched pending orders',
      200,
      await this.driverService.getPendingOrdersWithParams(page, limit, search),
    );
  }

  // View picked-up (accepted) orders
  @ApiBearerAuth('token')
  @Get('orders/picked-up')
  @UseGuards(JwtAuthGuard, new RolesGuard('driver'))
  @Roles('driver')
  async viewPickedUpOrders(
    @Req() req: Request,
    @Query('status') status: string,
  ) {
    const driverId = req['user']['id'] || '';

    return new ApiResponse(
      'Successfully fetched picked-up orders',
      200,
      await this.driverService.getPickedUpOrders(driverId, status),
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

  @ApiBearerAuth('token')
  @Get('history')
  @UseGuards(JwtAuthGuard, new RolesGuard('driver'))
  @Roles('driver')
  async viewCompletedOrders(
    @Req() req: Request,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    const driverId = req['user']['id'] || '';
    return new ApiResponse(
      'Successfully fetched completed orders',
      200,
      await this.driverService.getCompletedOrders(
        driverId,
        startDate,
        endDate,
        page,
        limit,
      ),
    );
  }
}
