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
import { PaymentService } from './payment.service';
import { MakePaymentDto } from './dto/make-payment.dto';

@ApiTags('Payments')
@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @ApiBearerAuth('token')
  @Post('pay')
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  @ApiOperation({
    summary: 'Pay for the order',
    description: 'Allows a client to pay the price of an order.',
  })
  async makePayment(
    @Req() request: Request,
    makePaymentDto: MakePaymentDto,
  ): Promise<ResponseWrapper<any>> {
    const userId = request['user']['id'] || '';
    const order = await this.paymentService.makePayment(userId, makePaymentDto);
    return new ResponseWrapper('Order created successfully', 201, order);
  }
}
