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
import { ApiResponse } from 'src/common/response.wrapper';

@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  async createOrder(
    @Req() request: Request,
    @Body() createOrderDto: CreateOrderDto,
  ): Promise<ApiResponse<any>> {
    const userId = request['user']['id'] || '';
    const order = await this.orderService.createOrder(userId, createOrderDto);
    return new ApiResponse('Order created successfully', 201, order);
  }

  @Get()
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  async getOrders(@Req() request: Request): Promise<ApiResponse<any>> {
    const userId = request['user']['id'] || '';
    const orders = await this.orderService.getOrdersByUserId(userId);
    return new ApiResponse('Orders fetched successfully', 200, orders);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  async getOrderById(
    @Req() request: Request,
    @Param('id') id: string,
  ): Promise<ApiResponse<any>> {
    const userId = request['user']['id'] || '';
    const order = await this.orderService.getOrderById(id, userId);
    return new ApiResponse('Order fetched successfully', 200, order);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  async updateOrder(
    @Req() request: Request,
    @Param('id') id: string,
    @Body() updateOrderDto: UpdateOrderDto,
  ): Promise<ApiResponse<any>> {
    const userId = request['user']['id'] || '';
    const updatedOrder = await this.orderService.updateOrder(
      id,
      userId,
      updateOrderDto,
    );
    return new ApiResponse('Order updated successfully', 200, updatedOrder);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  async cancelOrder(
    @Req() request: Request,
    @Param('id') id: string,
  ): Promise<ApiResponse<any>> {
    const userId = request['user']['id'] || '';
    const canceledOrder = await this.orderService.cancelOrder(id, userId);
    return new ApiResponse('Order canceled successfully', 200, canceledOrder);
  }
}
