import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  isNotEmpty,
  IsNotEmpty,
  IsNumber,
  isString,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateMenuDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  price: number;
}
