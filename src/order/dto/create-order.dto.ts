import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsArray, IsNotEmpty, isEnum, IsEnum } from 'class-validator';

export class CreateOrderDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty()
  @IsArray()
  @IsNotEmpty()
  menuItemIds: string[]; // Array of menu item (menuId) UUIDs

  @ApiProperty()
  @IsEnum(['pending', 'accepted', 'rejected', 'completed'])
  status: string = 'pending';
}
