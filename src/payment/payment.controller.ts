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
import { VerifyPaymentDto } from './dto/verify-payment.dto';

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
          checkout_url:
            'https://checkout.chapa.co/checkout/payment/6m3JX1r1NLXsymel0edCtYiBTE80iTo69OpbT1nClPDGc',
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

  @ApiBearerAuth('token')
  @Get('verify')
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  @ApiOperation({
    summary: 'Verify payment',
    description: 'Allows a client to verify the payment of an order.',
  })
  @HttpCode(200)
  @ApiResponse({
    status: 200,
    description: 'Payment verified successfully.',
    schema: {
      example: {
        message: 'Payment verified successfully',
        statusCode: 200,
        data: {
          first_name: 'Ayelech',
          last_name: 'Ayele',
          email: null,
          phone_number: '1234567890',
          currency: 'ETB',
          amount: 2500,
          charge: null,
          mode: 'test',
          method: null,
          type: 'Unknown',
          status: 'pending',
          reference: null,
          tx_ref: 'order-816ada68-3190-4bb0-bd8a-9985cc35ec84-1735229760860',
          customization: {
            title: null,
            description: null,
            logo: null,
          },
          meta: {
            hide_receipt: 'true',
          },
          created_at: '2024-12-26T16:16:01.000000Z',
          updated_at: '2024-12-26T16:16:01.000000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid payment verification details.',
    schema: {
      example: {
        message: 'Invalid transaction reference',
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  async verifyPayment(
    @Body() verifyPaymentDto: VerifyPaymentDto,
  ): Promise<ResponseWrapper<any>> {
    return new ResponseWrapper(
      'Payment verified successfully',
      200,
      await this.paymentService.verifyPayment(verifyPaymentDto),
    );
  }
}
