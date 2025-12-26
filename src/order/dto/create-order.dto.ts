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
    description: 'Status of the order',
    enum: ['pending', 'accepted', 'rejected', 'completed'],
    default: 'pending',
  })
  @IsEnum(['pending', 'accepted', 'rejected', 'completed'])
  status: string = 'pending';
}
