import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtService {
  constructor(private readonly configService: ConfigService) {}

  // Generates a JWT token based on the payload and token type
  generateToken(payload: object, type: 'access' | 'refresh' | 'otp'): string {
    const secret = this.configService.get<string>(
      type === 'access'
        ? 'JWT_ACCESS_SECRET'
        : type === 'refresh'
          ? 'JWT_REFRESH_SECRET'
          : 'JWT_OTP_SECRET',
    );
    const expiresIn =
      type === 'access' ? '5m' : type === 'refresh' ? '7d' : '30m';

    return jwt.sign(payload, secret, { expiresIn });
  }

  // Validates a JWT token based on the token and token type
  validateToken(token: string, type: 'access' | 'refresh' | 'otp'): any {
    const secret = this.configService.get<string>(
      type === 'access'
        ? 'JWT_ACCESS_SECRET'
        : type === 'refresh'
          ? 'JWT_REFRESH_SECRET'
          : 'JWT_OTP_SECRET',
    );

    try {
      return jwt.verify(token, secret);
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token.');
    }
  }
}
