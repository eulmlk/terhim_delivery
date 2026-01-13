import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class DriverIdDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  driverId: string;
}
