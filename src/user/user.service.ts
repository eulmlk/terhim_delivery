import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RedisService } from '../redis/redis.service';
import { User } from 'src/domain/user.entity';
import { JwtService } from 'src/jwt/jwt.service';
import { ApiResponse } from 'src/common/response.wrapper';
import { OtpService } from 'src/otp/otp.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  private readonly otpExpiry = 300; // 5 minutes

  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    private readonly redisService: RedisService,
    private readonly otpService: OtpService,
    private readonly jwtService: JwtService,
  ) {}

  // Send OTP to the provided phone number
  async sendOtp(phoneNumber: string): Promise<ApiResponse<any>> {
    // If the phone number is empty, throw an error
    if (!phoneNumber) {
      throw new BadRequestException('Phone number is required.');
    }

    try {
      const otp = Math.floor(1000 + Math.random() * 9000).toString(); // Generate a random 4-digit OTP
      await this.otpService.sendOtp(phoneNumber, otp); // Use the OTP service to send OTP

      // If OTP is not received, throw an error
      if (!otp) {
        throw new InternalServerErrorException('Failed to send OTP.');
      }

      // Hash the OTP using bycrypt and store it in Redis
      // Hash the OTP using bcrypt and store it in Redis
      const hashedOtp = await bcrypt.hash(otp, 10);
      await this.redisService.set(phoneNumber, hashedOtp, this.otpExpiry);
    } catch (error) {
      throw error; // Rethrow the exception
    }

    return new ApiResponse('OTP sent successfully.');
  }

  // Verify the provided OTP for the given phone number
  async verifyOtp(otp: string, phoneNumber: string): Promise<ApiResponse<any>> {
    // Validate the OTP and phone number
    if (!otp || !phoneNumber) {
      throw new BadRequestException('OTP and phone number are required.');
    }

    // Get the hashed OTP from Redis
    const hashedOtp = await this.redisService.get(phoneNumber);

    // If OTP is not found, throw an error
    if (!hashedOtp) {
      throw new UnauthorizedException('Invalid or expired OTP.');
    }

    // Compare the provided OTP with the hashed OTP
    const isOtpValid = await bcrypt.compare(otp, hashedOtp);
    if (!isOtpValid) {
      throw new UnauthorizedException('Invalid or expired OTP.');
    }

    // Remove the OTP from Redis
    await this.redisService.delete(phoneNumber);

    // Search for the user with the provided phone number
    const user = await this.userRepository.findOne({
      where: { phoneNumber },
    });

    // If user is not found, return a JWT token
    if (!user) {
      const otpToken = this.jwtService.generateToken({ phoneNumber }, 'otp');

      return new ApiResponse('OTP verified successfully.', 200, {
        available: false,
        token: otpToken,
      });
    }

    // If user is found, return the user data and two JWT tokens
    const payload = { id: user.id, phoneNumber: user.phoneNumber };
    const accessToken = this.jwtService.generateToken(payload, 'access');
    const refreshToken = this.jwtService.generateToken(payload, 'refresh');
    const data = { ...user, accessToken, refreshToken };

    // Add the refresh token to Redis
    await this.redisService.set(
      `refreshToken:${user.id}`,
      refreshToken,
      7 * 24 * 60 * 60,
    ); // 7 days

    return new ApiResponse('OTP verified successfully.', 200, {
      available: true,
      data,
    });
  }

  // Register a new user with the provided user data
  async register(userData: any): Promise<ApiResponse<any>> {
    if (!userData.otpToken) {
      throw new BadRequestException('OTP token is required.');
    }

    // Get the phone number from the otpToken
    const payload = this.jwtService.validateToken(userData.otpToken, 'otp');

    if (!payload.phoneNumber) {
      throw new BadRequestException('Phone number is required.');
    }

    userData.phoneNumber = payload.phoneNumber;

    const existingUser = await this.userRepository.findOne({
      where: { phoneNumber: userData.phoneNumber },
    });

    if (existingUser) {
      throw new BadRequestException(
        'User with this phone number already exists.',
      );
    }

    if (!userData.firstName) {
      throw new BadRequestException('First name is required.');
    }

    if (!userData.lastName) {
      throw new BadRequestException('Last name is required.');
    }

    if (!userData.gender) {
      throw new BadRequestException("Gender is required. Use 'M' or 'F'.");
    }

    userData.gender = userData.gender.toLowerCase();
    if (userData.gender !== 'm' && userData.gender !== 'f') {
      throw new BadRequestException("Gender must be 'M' or 'F'.");
    }

    // Validate user data
    const { firstName, lastName, gender, phoneNumber, email, role } = userData;

    // Create a new User entity
    const user = new User();
    user.firstName = firstName;
    user.lastName = lastName;
    user.gender = gender;
    user.phoneNumber = phoneNumber;
    user.email = email;
    user.role = role || 'client';

    const accessToken = this.jwtService.generateToken(
      { id: user.id, phoneNumber: user.phoneNumber },
      'access',
    );

    const refreshToken = this.jwtService.generateToken(
      { id: user.id, phoneNumber: user.phoneNumber },
      'refresh',
    );

    // Add the refresh token to Redis
    await this.redisService.set(
      `refreshToken:${user.id}`,
      refreshToken,
      7 * 24 * 60 * 60,
    ); // 7 days

    // Save user in the database
    return new ApiResponse('User registered successfully', 201, {
      ...(await this.userRepository.save(user)),
      accessToken,
      refreshToken,
    });
  }

  // Logout the user with the provided refresh token
  async logout(refreshToken: string): Promise<ApiResponse<any>> {
    const payload = this.jwtService.validateToken(refreshToken, 'refresh');
    const userId = payload.id;

    const storedToken = await this.redisService.get(`refreshToken:${userId}`);
    if (storedToken !== refreshToken) {
      throw new UnauthorizedException('Invalid refresh token.');
    }

    // Remove the refresh token from Redis
    await this.redisService.delete(`refreshToken:${userId}`);
    return new ApiResponse('Logout successful.');
  }

  // Refresh the access token with the provided refresh token
  async refreshToken(refreshToken: string): Promise<ApiResponse<any>> {
    if (!refreshToken) {
      throw new BadRequestException('Refresh token is required.');
    }

    // Validate the refresh token
    const payload = this.jwtService.validateToken(refreshToken, 'refresh');
    const userId = payload.id;

    // Validate the refresh token
    const storedToken = await this.redisService.get(`refreshToken:${userId}`);
    if (storedToken !== refreshToken) {
      throw new UnauthorizedException('Invalid refresh token.');
    }

    // Generate a new access token
    const accessToken = this.jwtService.generateToken(
      { id: userId, phoneNumber: payload.phoneNumber },
      'access',
    );

    return new ApiResponse('Access token refreshed successfully.', 200, {
      accessToken,
    });
  }
}
