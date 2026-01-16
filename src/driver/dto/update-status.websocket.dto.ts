import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString, isString } from 'class-validator';

export class UpdateStatusWebsocketDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(['accepted', 'rejected'], {
    message: 'status must be either accepted or rejected',
  })
  readonly status: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  readonly orderId: string;
}
