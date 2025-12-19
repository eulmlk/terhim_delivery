import { Controller, Get, Put, Param } from '@nestjs/common';

@Controller('drivers')
export class DriverController {
  @Get('orders')
  getCurrentOrders() {
    // Logic to fetch orders for drivers
  }

  @Put('orders/:orderId/accept')
  acceptOrder(@Param('orderId') orderId: string) {
    // Logic to accept an order
  }

  @Put('orders/:orderId/reject')
  rejectOrder(@Param('orderId') orderId: string) {
    // Logic to reject an order
  }
}
