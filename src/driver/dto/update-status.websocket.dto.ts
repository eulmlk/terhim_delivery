import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString, isString } from 'class-validator';

export class UpdateStatusWebsocketDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(['accepted', 'picked-up'], {
    message: 'status must be either accepted or picked-up',
  })
  readonly status: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  readonly orderId: string;
}
