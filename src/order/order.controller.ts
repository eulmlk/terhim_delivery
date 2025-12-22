import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Put,
  Delete,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { JwtAuthGuard } from 'src/jwt/jwt.guard';
import { Roles } from 'src/jwt/role.decorator';
import { RolesGuard } from 'src/jwt/role.guard';
import {
  ApiResponse,
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ApiResponse as ResponseWrapper } from 'src/common/response.wrapper';

@ApiTags('Orders')
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @ApiBearerAuth('token')
  @Post()
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  @ApiOperation({
    summary: 'Create a new order',
    description: 'Allows a client to create a new order.',
  })
  @ApiResponse({
    status: 201,
    description: 'Order created successfully.',
    schema: {
      example: {
        message: 'Order created successfully',
        statusCode: 201,
        data: {
          status: 'pending',
          address: 'Addis Ababa, Ethiopia',
          user: {
            id: '19f2c1cf-8dd6-4fd6-aa69-9884c4db9d63',
            firstName: 'string',
            lastName: 'string',
            gender: 'm',
            phoneNumber: '+251964767937',
            role: 'client',
            email: 'string',
            createdAt: '2024-12-18T19:29:26.771Z',
            updatedAt: '2024-12-18T19:29:26.771Z',
          },
          menuItems: [
            {
              id: '63a4649b-d677-41c5-a0aa-8bdf5f79c40b',
              name: 'Some Food',
              description: 'Its delicious',
              price: '120.00',
            },
          ],
          id: 'ede180d7-89bb-417b-93a6-29363ec6ee63',
          createdAt: '2024-12-20T14:52:49.985Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
    schema: {
      example: {
        message: 'Invalid or expired token.',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  async createOrder(
    @Req() request: Request,
    @Body() createOrderDto: CreateOrderDto,
  ): Promise<ResponseWrapper<any>> {
    const userId = request['user']['id'] || '';
    const order = await this.orderService.createOrder(userId, createOrderDto);
    return new ResponseWrapper('Order created successfully', 201, order);
  }

  @ApiBearerAuth('token')
  @Get()
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  @ApiOperation({
    summary: 'Get all orders',
    description: 'Retrieve all orders for the authenticated client.',
  })
  @ApiResponse({ status: 200, description: 'Orders fetched successfully.' })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
    schema: {
      example: {
        message: 'Invalid or expired token.',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  async getOrders(@Req() request: Request): Promise<ResponseWrapper<any>> {
    const userId = request['user']['id'] || '';
    const orders = await this.orderService.getOrdersByUserId(userId);
    return new ResponseWrapper('Orders fetched successfully', 200, orders);
  }

  @ApiBearerAuth('token')
  @Get(':id')
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  @ApiOperation({
    summary: 'Get order by ID',
    description:
      'Retrieve a specific order by its ID for the authenticated client.',
  })
  @ApiResponse({ status: 200, description: 'Order fetched successfully.' })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
    schema: {
      example: {
        message: 'Invalid or expired token.',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Order not found.' })
  async getOrderById(
    @Req() request: Request,
    @Param('id') id: string,
  ): Promise<ResponseWrapper<any>> {
    const userId = request['user']['id'] || '';
    const order = await this.orderService.getOrderById(id, userId);
    return new ResponseWrapper('Order fetched successfully', 200, order);
  }

  @ApiBearerAuth('token')
  @Put(':id')
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  @ApiOperation({
    summary: 'Update an order',
    description:
      'Update the details of a specific order by its ID for the authenticated client.',
  })
  @ApiResponse({ status: 200, description: 'Order updated successfully.' })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
    schema: {
      example: {
        message: 'Invalid or expired token.',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Order not found.' })
  async updateOrder(
    @Req() request: Request,
    @Param('id') id: string,
    @Body() updateOrderDto: UpdateOrderDto,
  ): Promise<ResponseWrapper<any>> {
    const userId = request['user']['id'] || '';
    const updatedOrder = await this.orderService.updateOrder(
      id,
      userId,
      updateOrderDto,
    );
    return new ResponseWrapper('Order updated successfully', 200, updatedOrder);
  }

  @ApiBearerAuth('token')
  @Delete(':id')
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  @ApiOperation({
    summary: 'Cancel an order',
    description:
      'Cancel a specific order by its ID for the authenticated client.',
  })
  @ApiResponse({ status: 200, description: 'Order canceled successfully.' })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
    schema: {
      example: {
        message: 'Invalid or expired token.',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Order not found.' })
  async cancelOrder(
    @Req() request: Request,
    @Param('id') id: string,
  ): Promise<ResponseWrapper<any>> {
    const userId = request['user']['id'] || '';
    const canceledOrder = await this.orderService.cancelOrder(id, userId);
    return new ResponseWrapper(
      'Order canceled successfully',
      200,
      canceledOrder,
    );
  }
}
