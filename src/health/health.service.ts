import { Injectable } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';
import { ApiResponse } from 'src/common/response.wrapper';

@Injectable()
export class HealthService {
  constructor(
    private health: HealthCheckService, // Injecting HealthCheckService
    private db: TypeOrmHealthIndicator, // Injecting TypeOrmHealthIndicator
  ) {}

  @HealthCheck()
  async checkHealth() {
    await this.isHealthy();
    return new ApiResponse(true, 'Healthy', null);
  }

  // This method returns the health status of the application
  async isHealthy() {
    return this.health.check([
      async () => this.db.pingCheck('database', { timeout: 3000 }), // Checking the health of the database
    ]);
  }
}
