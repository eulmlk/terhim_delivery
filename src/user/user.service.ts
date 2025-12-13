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

    // Validate the phone number
    const isValidPhoneNumber = this.validatePhoneNumber(phoneNumber);
    if (!isValidPhoneNumber) {
      throw new BadRequestException('Invalid phone number.');
    }

    try {
      const otp = await this.otpService.sendOtp(phoneNumber); // Use the OTP service to send OTP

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
  async verifyOtp(
    otp: string,
    phoneNumber: string,
  ): Promise<ApiResponse<{ token: string }>> {
    // Validate the OTP and phone number
    if (!otp || !phoneNumber) {
      throw new BadRequestException('OTP and phone number are required.');
    }

    console.log('otp', otp);
    console.log('phoneNumber', phoneNumber);

    // Get the hashed OTP from Redis
    const hashedOtp = await this.redisService.get(phoneNumber);
    console.log('hashedOtp', hashedOtp);

    // If OTP is not found, throw an error
    if (!hashedOtp) {
      throw new UnauthorizedException('Invalid or expired OTP.');
    }

    // Compare the provided OTP with the hashed OTP
    const isOtpValid = await bcrypt.compare(otp, hashedOtp);
    if (!isOtpValid) {
      throw new UnauthorizedException('Invalid or expired OTP.');
    }

    // Generate a JWT token after OTP verification
    const otpToken = this.jwtService.generateToken({ phoneNumber }, 'otp');

    return new ApiResponse('OTP verified successfully.', 200, {
      token: otpToken,
    });
  }

  // Validate the provided phone number
  private validatePhoneNumber(phoneNumber: string): boolean {
    const numberPattern = /^\+?\d+$/; // Regex pattern for all numbers or a + followed by all numbers
    return numberPattern.test(phoneNumber);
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

    if (!this.validatePhoneNumber(payload.phoneNumber)) {
      throw new BadRequestException('Invalid phone number.');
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
    const { firstName, lastName, gender, phoneNumber, email } = userData;

    // Create a new User entity
    const user = new User();
    user.firstName = firstName;
    user.lastName = lastName;
    user.gender = gender;
    user.phoneNumber = phoneNumber;
    user.email = email;

    // Save user in the database
    return new ApiResponse(
      'User registered successfully',
      201,
      await this.userRepository.save(user),
    );
  }

  // Login with the provided OTP token
  async login(otpToken: string): Promise<ApiResponse<any>> {
    if (!otpToken) {
      throw new BadRequestException('OTP token is required.');
    }

    // Validate the OTP token
    const payload = this.jwtService.validateToken(otpToken, 'otp');
    const phoneNumber = payload.phoneNumber;

    // Find the user in the database
    const user = await this.userRepository.findOne({ where: { phoneNumber } });
    if (!user) {
      throw new UnauthorizedException('User not found.');
    }

    // Generate tokens
    const newPayload = { id: user.id, phoneNumber: user.phoneNumber };
    const accessToken = this.jwtService.generateToken(newPayload, 'access');
    const refreshToken = this.jwtService.generateToken(newPayload, 'refresh');

    // Store refresh token in Redis
    await this.redisService.set(
      `refreshToken:${user.id}`,
      refreshToken,
      7 * 24 * 60 * 60,
    ); // 7 days

    return new ApiResponse('Logged in successfully.', 200, {
      accessToken,
      refreshToken,
    });
  }

  // Logout the user with the provided refresh token
  async logout(refreshToken: string): Promise<ApiResponse<any>> {
    const payload = this.jwtService.validateToken(refreshToken, 'refresh');
    const userId = payload.id;

    // Remove the refresh token from Redis
    await this.redisService.delete(`refreshToken:${userId}`);
    return new ApiResponse('Logout successful.');
  }

  // Refresh the access token with the provided refresh token
  async refreshToken(refreshToken: string): Promise<ApiResponse<any>> {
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
