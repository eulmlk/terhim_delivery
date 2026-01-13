import { Controller, Post, Body } from '@nestjs/common';
import { ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateOrderDto } from 'src/order/dto/create-order.dto';
import { UpdateOrderDto } from 'src/order/dto/update-order.dto';
import { DriverIdDto } from './dto/driverid.dto';

@ApiTags('Client Websocket Subscription Messages')
@Controller('')
export class Messages2Controller {
  @Post('subscribe-location')
  async handleClientSubscription(@Body() driverDto: DriverIdDto) {
    return null;
  }

  @Post('unsubscribe-location')
  async handleClientUnsubscription(@Body() driverDto: DriverIdDto) {
    return null;
  }

  @Post('place-order')
  @ApiResponse({
    status: 201,
    description: 'Order placed successfully',
    example: {
      success: true,
      message: 'Order placed successfully',
      data: {
        status: 'pending',
        address: 'addis',
        paymentMethod: 'chapa',
        items: [
          {
            quantity: 7,
            menuItem: {
              id: '807db883-c18a-48d0-9335-66c57e773c7e',
              name: 'Not Delicious at All',
              description: 'Blah blah blah some description',
              price: '1200.00',
              category: null,
              image:
                'https://res.cloudinary.com/dqrnan4nd/image/upload/v1735068878/menu_images/807db883-c18a-48d0-9335-66c57e773c7e.png',
            },
            id: 48,
          },
        ],
        user: {
          id: 'bf12fb33-6361-41f2-bcd2-631acc69f9ae',
          firstName: 'Abebe',
          lastName: 'Kebede',
          gender: 'm',
          phoneNumber: '+251964767937',
          role: 'client',
          email: null,
          profilePicture: null,
          createdAt: '2025-01-01T15:51:51.917Z',
          updatedAt: '2025-01-01T15:51:51.917Z',
        },
        id: '3242f37f-a5b6-473e-8c95-a976cc978add',
        createdAt: '2025-01-13T17:08:43.682Z',
      },
    },
  })
  async handlePlaceOrder(@Body() orderData: CreateOrderDto) {
    return null;
  }

  @Post('update-order')
  async handleUpdateOrder(@Body() orderData: UpdateOrderDto) {
    return null;
  }
}
