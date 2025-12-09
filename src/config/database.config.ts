import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Injectable service for retrieving database configuration.
 */
@Injectable()
export class DatabaseConfigService {
  constructor(private readonly configService: ConfigService) {}

  get host(): string {
    return this.configService.get<string>('DATABASE_HOST', 'localhost');
  }

  get port(): number {
    return this.configService.get<number>('DATABASE_PORT', 0);
  }

  get username(): string {
    return this.configService.get<string>('DATABASE_USERNAME', 'default_user');
  }

  get password(): string {
    return this.configService.get<string>(
      'DATABASE_PASSWORD',
      'default_password',
    );
  }

  get database(): string {
    return this.configService.get<string>('DATABASE_NAME', 'default_db');
  }
}
