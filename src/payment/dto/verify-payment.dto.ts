import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsUrl,
  IsOptional,
} from 'class-validator';

export class VerifyPaymentDto {
  @ApiProperty({
    title: 'Transaction Reference',
    description: 'Unique transaction reference returned by the pay endpoint',
  })
  @IsString()
  @IsNotEmpty()
  txRef: string; // Transaction reference

  @ApiProperty({
    title: 'Order ID',
    description: 'Unique order ID',
  })
  @IsString()
  @IsNotEmpty()
  orderId: string; // Order ID
}
