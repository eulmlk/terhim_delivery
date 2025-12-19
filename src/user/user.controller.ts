import {
  Controller,
  Post,
  Body,
  Headers,
  HttpCode,
  BadRequestException,
} from '@nestjs/common';
import { UserService } from './user.service';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { RegisterUserDto } from './dto/register.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { ApiResponse as ResponseWrapper } from 'src/common/response.wrapper';

@ApiTags('Users') // Add API tag for organization
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @ApiOperation({ summary: 'Send OTP to the phone number' })
  @ApiResponse({
    status: 200,
    description: 'OTP sent successfully',
    schema: {
      example: new ResponseWrapper('OTP sent successfully.', 200, null),
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid phone number specified',
    schema: {
      example: new ResponseWrapper('Invalid phone number.', 400, null),
    },
  })
  @Post('send-otp')
  @HttpCode(200)
  sendOtp(@Body() sendOtpDto: SendOtpDto) {
    return this.userService.sendOtp(sendOtpDto.phoneNumber);
  }

  @ApiOperation({ summary: 'Verify OTP for the provided phone number' })
  @ApiResponse({
    status: 200,
    description: 'OTP verified successfully',
    schema: {
      example: new ResponseWrapper('OTP verified successfully.', 200, {
        available: true,
        data: { id: 'some-uuid', firstName: 'Abebe', lastName: 'Kebede' },
      }),
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid OTP',
    schema: { example: new ResponseWrapper('Invalid OTP.', 401, null) },
  })
  @Post('verify-otp')
  @HttpCode(200)
  verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.userService.verifyOtp(
      verifyOtpDto.otp,
      verifyOtpDto.phoneNumber,
    );
  }

  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({
    status: 201,
    description: 'User successfully registered',
    schema: {
      example: new ResponseWrapper('User registered successfully', 201, {
        firstName: 'Abebe',
        lastName: 'Kebede',
        gender: 'male',
        phoneNumber: 'some-phone-number',
        email: null,
        id: 'some-uuid',
        createdAt: '2024-12-12T14:50:22.534Z',
        updatedAt: '2024-12-12T14:50:22.534Z',
      }),
    },
  })
  @ApiResponse({
    status: 400,
    description: 'User registration failed',
    schema: {
      example: new ResponseWrapper('OTP token is required.', 400, null),
    },
  })
  @Post('register')
  register(@Body() registerUserDto: RegisterUserDto) {
    return this.userService.register(registerUserDto);
  }

  // Endpoint to logout with refresh token
  @ApiOperation({ summary: 'Logout with refresh token' })
  @ApiResponse({
    status: 200,
    description: 'Logged out successfully',
    schema: {
      example: {
        message: 'Logout successful.',
        statusCode: 200,
        data: null,
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Logged out successfully',
    schema: {
      example: {
        message: 'Invalid refresh token.',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiBearerAuth('token')
  @Post('logout')
  @HttpCode(200)
  logout(@Headers() headers: any) {
    const authHeader = headers['authorization'];
    const token = this.extractBearerToken(authHeader);
    return this.userService.logout(token);
  }

  // Endpoint to refresh access token
  @ApiOperation({ summary: 'Refresh the access token' })
  @ApiResponse({
    status: 200,
    description: 'Access token refreshed successfully',
    schema: {
      example: {
        message: 'Access token refreshed successfully.',
        statusCode: 200,
        data: {
          accessToken: 'some-new-access-token',
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Access token refresh fails',
    schema: {
      example: {
        message: 'Invalid refresh token.',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiBearerAuth('token')
  @Post('tokens/refresh')
  @HttpCode(200)
  refreshToken(@Headers() headers: any) {
    const authHeader = headers['authorization'];
    const token = this.extractBearerToken(authHeader);
    return this.userService.refreshToken(token);
  }

  private extractBearerToken(authHeader: string): string {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new BadRequestException('Invalid Authorization Header');
    }
    return authHeader.split(' ')[1]; // Extract the token
  }
}
