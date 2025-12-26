import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsInt, Min } from 'class-validator';

export class OrderItemDto {
  @ApiProperty({ description: 'UUID of the menu item' })
  @IsString()
  @IsNotEmpty()
  menuItemId: string;

  @ApiProperty({ description: 'Quantity of the menu item', example: 1 })
  @IsInt()
  @Min(1)
  quantity: number;
}
