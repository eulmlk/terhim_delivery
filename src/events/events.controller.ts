import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Events for Clients')
@Controller('')
export class EventsController {
  constructor() {}

  // Dummy endpoint for viewing responses
  @ApiOperation({
    description:
      'Listen to responses, after sending any message to the websockets a response will be sent back through this event',
  })
  @Get('response')
  async listenToResponses() {
    return null;
  }

  // Dummy endpoint for listening to driver location updates
  @ApiOperation({
    description: 'Listen to driver location updates',
  })
  @Get('location-updated')
  async listenToLocationUpdates() {
    return null;
  }

  // Dummy endpoint for listening to order status updates
  @ApiOperation({
    description:
      'Listen to order status updates, when driver updates order status, this event will be triggered',
  })
  @Get('order-status-update')
  async listenToOrderStatusUpdates() {
    return null;
  }
}
