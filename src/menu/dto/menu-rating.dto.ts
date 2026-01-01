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

export class MenuRatingDto {
  @ApiProperty({ title: 'Rating of the menu item' })
  @IsInt()
  @Min(1)
  @Max(5)
  @IsNotEmpty()
  @Type(() => Number)
  rating: number;

  @ApiProperty({ title: 'Optional comment on the menu item', required: false })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  comment?: string;
}
