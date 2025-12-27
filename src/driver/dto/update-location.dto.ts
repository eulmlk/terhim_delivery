import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class UpdateLocationDto {
  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  readonly latitude: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  readonly longitude: number;
}
