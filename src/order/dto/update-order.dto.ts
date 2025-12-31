import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsOptional, ValidateNested } from 'class-validator';
import { OrderItemDto } from './order-item.dto';

export class UpdateOrderDto {
  @ApiProperty()
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @ApiProperty()
  @IsEnum(['cash', 'chapa'], {
    message: "paymentMethod must be either 'cash' or 'chapa'",
  })
  @IsOptional()
  paymentMethod: string;
}
