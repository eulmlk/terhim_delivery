import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEnum,
  IsNotEmpty,
  Matches,
} from 'class-validator';

export class CreateDriverDto {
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

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @Matches(/^\+?\d{10,15}$/, {
    message:
      'Phone number must be in a valid format (+1234567890 or 1234567890).',
  })
  phoneNumber: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @Matches(/^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/, {
    message: 'Invalid email address format',
  })
  email?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  licensePlateNumber: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  vehicleType: string;
}
