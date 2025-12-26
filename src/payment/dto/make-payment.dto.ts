import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsArray, IsNotEmpty, isEnum, IsEnum } from 'class-validator';

export class MakePaymentDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  orderId: string; // UUID of the order
}
