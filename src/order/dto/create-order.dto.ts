import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsArray,
  IsNotEmpty,
  IsEnum,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { OrderItemDto } from './order-item.dto';

export class CreateOrderDto {
  @ApiProperty({ description: 'Delivery address for the order' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({
    description: 'Array of menu item–quantity pairs',
    type: [OrderItemDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @ApiProperty({
    description: 'Payment method for the order',
    enum: ['cash', 'chapa'],
  })
  @IsNotEmpty()
  @IsEnum(['cash', 'chapa'], {
    message: "paymentMethod must be either 'cash' or 'chapa'",
  })
  paymentMethod: string;
}
