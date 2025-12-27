import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  UseGuards,
  ForbiddenException,
  Post,
  Req,
} from '@nestjs/common';
import { DriverService } from './driver.service';
import { JwtAuthGuard } from 'src/jwt/jwt.guard';
import { RolesGuard } from 'src/jwt/role.guard';
import { Roles } from 'src/jwt/role.decorator';
import { ApiBearerAuth } from '@nestjs/swagger';
import { UpdateLocationDto } from './dto/update-location.dto';

@Controller('drivers')
@UseGuards(JwtAuthGuard, new RolesGuard('driver'))
export class DriverController {
  constructor(private readonly driverService: DriverService) {}

  // View pending orders
  @ApiBearerAuth('token')
  @Get('orders/pending')
  @UseGuards(JwtAuthGuard, new RolesGuard('driver'))
  @Roles('driver')
  async viewPendingOrders() {
    return this.driverService.getPendingOrders();
  }

  // View picked-up (accepted) orders
  @ApiBearerAuth('token')
  @Get('orders/picked-up')
  @UseGuards(JwtAuthGuard, new RolesGuard('driver'))
  @Roles('driver')
  async viewPickedUpOrders(@Req() req: Request) {
    const driverId = req['user']['id'] || '';
    return this.driverService.getPickedUpOrders(driverId);
  }

  // Accept or reject an order
  @ApiBearerAuth('token')
  @Patch('orders/:id/status')
  @UseGuards(JwtAuthGuard, new RolesGuard('driver'))
  @Roles('driver')
  async updateOrderStatus(
    @Param('id') orderId: string,
    @Body('status') status: 'accepted' | 'rejected',
    @Body('driverId') driverId: string,
  ) {
    if (!['accepted', 'rejected'].includes(status)) {
      throw new ForbiddenException('Invalid status');
    }
    return this.driverService.updateOrderStatus(orderId, status, driverId);
  }

  // Mark an order as completed
  @ApiBearerAuth('token')
  @Patch('orders/:id/complete')
  @UseGuards(JwtAuthGuard, new RolesGuard('driver'))
  @Roles('driver')
  async markOrderAsCompleted(
    @Param('id') orderId: string,
    @Body('driverId') driverId: string,
  ) {
    return this.driverService.markOrderAsCompleted(orderId, driverId);
  }

  @ApiBearerAuth('token')
  @Post('location')
  @UseGuards(JwtAuthGuard, new RolesGuard('driver'))
  @Roles('driver')
  async updateLocation(
    @Req() req: Request,
    @Body() updateLocationDto: UpdateLocationDto,
  ) {
    const driverId = req['user']['id'] || '';
    return this.driverService.updateLocation(updateLocationDto, driverId);
  }
}
