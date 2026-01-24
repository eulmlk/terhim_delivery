import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateDiscountDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  value: number;

  @ApiProperty({
    description: "Type must be either 'percent' or 'flat'",
  })
  @IsNotEmpty()
  @IsEnum(['percent', 'flat'], {
    message: "Type must be either 'percent' or 'flat'",
  })
  type: string;

  @ApiProperty({
    description: 'Start date in string format (e.g., "2025-01-01T00:00:00Z")',
  })
  @IsString()
  @IsNotEmpty()
  startDate: string;

  @ApiProperty({
    description: 'End date in string format (e.g., "2025-12-31T23:59:59Z")',
  })
  @IsString()
  @IsNotEmpty()
  endDate: string;
}
