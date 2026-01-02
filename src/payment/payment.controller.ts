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
  HttpCode,
  Query,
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
import Api from 'twilio/lib/rest/Api';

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
  @HttpCode(200)
  @ApiResponse({
    status: 200,
    description: 'Payment initiated successfully.',
    schema: {
      example: {
        message: 'Payment initiated successfully',
        statusCode: 200,
        data: {
          checkout_url: 'some-checkout-url',
        },
      },
    },
  })
  async makePayment(
    @Req() request: Request,
    @Body() makePaymentDto: MakePaymentDto,
  ): Promise<ResponseWrapper<any>> {
    const userId = request['user']['id'] || '';
    return new ResponseWrapper(
      'Payment initiated successfully',
      200,
      await this.paymentService.makePayment(userId, makePaymentDto),
    );
  }

  @Get('callback')
  @HttpCode(200)
  async verifyPayment(
    @Query('txRef') txRef: string,
  ): Promise<ResponseWrapper<any>> {
    return new ResponseWrapper(
      'Payment verified successfully',
      200,
      await this.paymentService.verifyPayment(txRef),
    );
  }
}
