import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtService {
  constructor(private readonly configService: ConfigService) {}

  getSecret(type: 'access' | 'refresh' | 'otp' | 'admin-access'): string {
    if (type === 'access' || type === 'admin-access') {
      return this.configService.get<string>('JWT_ACCESS_SECRET');
    }

    if (type === 'refresh') {
      return this.configService.get<string>('JWT_REFRESH_SECRET');
    }

    return this.configService.get<string>('JWT_OTP_SECRET');
  }

  getExpiry(type: 'access' | 'refresh' | 'otp' | 'admin-access'): string {
    if (type === 'access') {
      return '5m';
    }

    if (type === 'refresh') {
      return '7d';
    }

    if (type === 'otp') {
      return '30m';
    }

    return '15m';
  }

  // Generates a JWT token based on the payload and token type
  generateToken(
    payload: object,
    type: 'access' | 'refresh' | 'otp' | 'admin-access',
  ): string {
    const secret = this.getSecret(type);
    const expiresIn = this.getExpiry(type);

    return jwt.sign(payload, secret, { expiresIn });
  }

  // Validates a JWT token based on the token and token type
  validateToken(token: string, type: 'access' | 'refresh' | 'otp'): any {
    const secret = this.getSecret(type);

    try {
      return jwt.verify(token, secret);
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token.');
    }
  }
}
