import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Events for Drivers')
@Controller('')
export class Events2Controller {
  constructor() {}

  // Dummy endpoint for viewing responses
  @ApiOperation({
    description:
      'Listen to responses, after sending any message to the websockets a response will be sent back through this event',
  })
  @Get('response ')
  async listenToResponses() {
    return null;
  }

  // Dummy endpoint for listening to driver location updates
  @ApiOperation({
    description:
      'Listen to new orders, when a client places an order, this event will be triggered',
  })
  @Get('new-order')
  async listenToNewOrders() {
    return null;
  }

  // Dummy endpoint for listening to order status updates
  @ApiOperation({
    description:
      'Listen to order any updates, when client updates order, or driver updates order status, this event will be triggered',
  })
  @Get('order-update')
  async listenToOrderUpdates() {
    return null;
  }
}
