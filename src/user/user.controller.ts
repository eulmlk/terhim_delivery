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

@ApiTags('Users') // Add API tag for organization
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  // Endpoint to send OTP
  @ApiOperation({ summary: 'Send OTP to the phone number' })
  @ApiBody({
    description: 'Phone number to which OTP will be sent',
    type: Object,
    schema: {
      properties: {
        phoneNumber: { type: 'string', example: '+251963864238' },
      },
    },
    examples: {
      'valid-phone': {
        value: {
          phoneNumber: '+251963864238',
        },
        summary: 'Valid phone number',
      },
      'invalid-phone': {
        value: {
          phoneNumber: '+251-some-invalid-phone-number',
        },
        summary: 'Invalid phone number',
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'OTP sent successfully',
    schema: {
      example: {
        message: 'OTP sent successfully.',
        statusCode: 200,
        data: null,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid phone number specified',
    schema: {
      example: {
        message: 'Invalid phone number.',
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  @Post('send-otp')
  @HttpCode(200)
  sendOtp(@Body('phoneNumber') phoneNumber: string) {
    return this.userService.sendOtp(phoneNumber);
  }

  // Endpoint to verify OTP
  @ApiOperation({ summary: 'Verify OTP for the provided phone number' })
  @ApiBody({
    description: 'OTP and phone number to verify',
    type: Object,
    schema: {
      properties: {
        otp: { type: 'string', example: '1234' },
        phoneNumber: { type: 'string', example: '1234567890' },
      },
    },
    examples: {
      'valid-otp': {
        value: { otp: '1234', phoneNumber: '1234567890' },
        summary: 'Valid OTP and phone number',
      },
      'invalid-otp': {
        value: { otp: '0000', phoneNumber: '1234567890' },
        summary: 'Invalid OTP',
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'OTP verified successfully',
    schema: {
      example: {
        message: 'OTP verified successfully.',
        statusCode: 200,
        data: {
          message: 'OTP verified successfully.',
          statusCode: 200,
          data: {
            available: true,
            data: {
              id: '43215ddd-b677-4af0-803d-073fc195492a',
              firstName: 'Abebe',
              lastName: 'Kebede',
              gender: 'm',
              phoneNumber: '+251964646464',
              email: null,
              createdAt: '2024-12-12T14:50:22.534Z',
              updatedAt: '2024-12-12T14:50:22.534Z',
              accessToken: 'some-access-token',
              refreshToken: 'some-refresh-token',
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'OTP verified successfully',
    schema: {
      example: {
        message: 'Invalid OTP.',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @Post('verify-otp')
  @HttpCode(200)
  verifyOtp(@Body() body: { otp: string; phoneNumber: string }) {
    return this.userService.verifyOtp(body.otp, body.phoneNumber);
  }

  // Endpoint to register a user
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({
    description: 'User data to register',
    type: Object,
    schema: {
      properties: {
        firstName: { type: 'string', example: 'John' },
        lastName: { type: 'string', example: 'Doe' },
        gender: {
          type: 'string',
          enum: ['male', 'female', 'other'],
          example: 'male',
        },
        email: {
          type: 'string',
          example: 'john.doe@example.com',
          nullable: true, // Email is optional
        },
        otpToken: {
          type: 'string',
          example: '123456',
          description: 'OTP token for verification',
          format: 'uuid', // OTP token as bearer token
        },
      },
    },
    examples: {
      'valid-registration': {
        value: {
          firstName: 'Abebe',
          lastName: 'Kebede',
          gender: 'm',
          otpToken: 'some-otp-token',
        },
        summary: 'Valid user registration with OTP token',
      },
      'invalid-registration': {
        value: {
          firstName: 'John',
          lastName: 'Doe',
        },
        summary: 'Invalid user registration (missing OTP token)',
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'User successfully registered',
    schema: {
      example: {
        message: 'User registered successfully',
        statusCode: 201,
        data: {
          firstName: 'Abebe',
          lastName: 'Kebede',
          gender: 'm',
          phoneNumber: 'some-phone-number',
          email: null,
          id: 'some-uuid',
          createdAt: '2024-12-12T14:50:22.534Z',
          updatedAt: '2024-12-12T14:50:22.534Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'User not registered',
    schema: {
      example: {
        message: 'OTP token is required.',
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  @Post('register')
  register(@Body() userData: any) {
    return this.userService.register(userData);
  }

  // Endpoint to logout with refresh token
  @ApiOperation({ summary: 'Logout with refresh token' })
  @ApiBody({
    description: 'Refresh token to log out',
    type: String,
    examples: {
      'valid-refresh-token': {
        value: { token: 'valid-refresh-token' },
        summary: 'Valid refresh token',
      },
      'expired-refresh-token': {
        value: { token: 'expired-refresh-token' },
        summary: 'Expired refresh token',
      },
    },
  })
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
  @ApiBearerAuth('refresh-token')
  @Post('logout')
  @HttpCode(200)
  logout(@Headers('authorization') authHeader: string) {
    const token = this.extractBearerToken(authHeader);
    return this.userService.logout(token);
  }

  // Endpoint to refresh access token
  @ApiOperation({ summary: 'Refresh the access token' })
  @ApiBody({
    description: 'Refresh token to get a new access token',
    type: String,
    examples: {
      'valid-refresh-token': {
        value: 'valid-refresh-token',
        summary: 'Valid refresh token',
      },
      'expired-refresh-token': {
        value: 'expired-refresh-token',
        summary: 'Expired refresh token',
      },
    },
  })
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
  @ApiBearerAuth('refresh-token')
  @Post('tokens/refresh')
  @HttpCode(200)
  refreshToken(@Headers('authorization') authHeader: string) {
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
