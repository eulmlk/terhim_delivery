import { Controller, Post, Body, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { UpdateLocationDto } from 'src/driver/dto/update-location.dto';
import { UpdateStatusDto } from 'src/driver/dto/update-status.dto';

@ApiTags('Driver Websocket Subscription Messages')
@Controller('')
export class MessagesController {
  constructor() {}

  // Dummy endpoint for updating driver location
  @Post('update-location')
  async updateLocation(@Body() locationData: UpdateLocationDto) {
    return null;
  }

  // Dummy endpoint for subscribing to pending orders
  @Post('pending-orders')
  async subscribePendingOrders() {
    return null;
  }

  // Dummy endpoint for updating order status
  @Post('update-order-status')
  async updateOrderStatus(
    @Body()
    orderData: UpdateStatusDto,
  ) {
    return null;
  }
}
