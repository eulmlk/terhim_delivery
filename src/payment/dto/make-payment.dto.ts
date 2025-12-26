import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsUrl,
  IsOptional,
} from 'class-validator';

export class MakePaymentDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  orderId: string; // UUID of the order

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  paymentMethod: string; // Payment method used

  @ApiProperty({ title: 'Callback URL', description: 'URL to verify payment' })
  @IsUrl()
  @IsNotEmpty()
  @IsOptional()
  callbackUrl: string; // URL to verify payment

  @ApiProperty({
    title: 'Return URL',
    description: 'URL to redirect to after payment',
  })
  @IsUrl()
  @IsNotEmpty()
  @IsOptional()
  returnUrl: string; // URL to redirect to after payment
}
