import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';

export class UpdateStatusDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(['accepted', 'rejected'])
  readonly status: string;
}
