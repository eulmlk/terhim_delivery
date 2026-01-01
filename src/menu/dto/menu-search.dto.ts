import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class MenuSearchDto {
  @ApiProperty({ title: 'Name of the menu item', required: false })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  name?: string;

  @ApiProperty({ title: 'Category of the menu item', required: false })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  category?: string;
}
