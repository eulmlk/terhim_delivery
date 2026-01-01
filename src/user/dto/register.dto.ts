import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEnum,
  IsJWT,
  IsNotEmpty,
  Matches,
} from 'class-validator';

export class RegisterUserDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(['m', 'f'], { message: 'Gender must be either m or f' })
  gender: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @Matches(/^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/, {
    message: 'Invalid email address format',
  })
  email?: string;

  @ApiProperty()
  @IsJWT()
  @IsNotEmpty()
  otpToken: string;
}
