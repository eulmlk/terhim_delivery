import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEnum, IsOptional } from 'class-validator';

export class UpdateOrderDto {
  @ApiProperty()
  @IsArray()
  @IsOptional()
  menuItemIds?: string[]; // Optional array of menu item (menuId) UUIDs

  @ApiProperty()
  @IsEnum(['pending', 'accepted', 'rejected', 'completed'])
  @IsOptional()
  status?: string;
}
