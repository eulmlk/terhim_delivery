import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString, isString } from 'class-validator';

export class UpdateStatusWebsocketDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  readonly orderId: string;
}
