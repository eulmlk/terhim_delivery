import { IsString, IsArray, IsNotEmpty, isEnum, IsEnum } from 'class-validator';

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  address: string;

  @IsArray()
  @IsNotEmpty()
  menuItemIds: string[]; // Array of menu item (menuId) UUIDs

  @IsEnum(['pending', 'accepted', 'rejected', 'completed'])
  status: string = 'pending';
}
