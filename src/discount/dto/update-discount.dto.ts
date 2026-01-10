import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class UpdateDiscountDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  @IsOptional()
  value: number;

  @ApiProperty({ required: false })
  @IsNotEmpty()
  @IsEnum(['percent', 'flat'], {
    message: "Type must be either 'percent' or 'flat'",
  })
  @IsOptional()
  type: string;

  @ApiProperty({ required: false })
  @IsNotEmpty()
  @IsDate()
  @IsOptional()
  startDate: Date;

  @ApiProperty({ required: false })
  @IsNotEmpty()
  @IsDate()
  @IsOptional()
  endDate: Date;
}
