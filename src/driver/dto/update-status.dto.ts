import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';

export class UpdateStatusDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(['accepted', 'picked-up'], {
    message: 'status must be either accepted or picked-up',
  })
  readonly status: string;
}
