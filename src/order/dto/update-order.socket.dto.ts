import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { OrderItemDto } from './order-item.dto';

export class UpdateOrderSocketDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  id: string;

  @ApiProperty({ required: false })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items?: OrderItemDto[];

  @ApiProperty({ required: false })
  @IsEnum(['cash', 'chapa'], {
    message: "paymentMethod must be either 'cash' or 'chapa'",
  })
  @IsOptional()
  paymentMethod?: string;
}
