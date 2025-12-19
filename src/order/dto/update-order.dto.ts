import { IsArray, IsEnum, IsOptional } from 'class-validator';

export class UpdateOrderDto {
  @IsArray()
  @IsOptional()
  menuItemIds?: string[]; // Optional array of menu item (menuId) UUIDs

  @IsEnum(['pending', 'accepted', 'rejected', 'completed'])
  @IsOptional()
  status?: string;
}
