import { Controller, Get } from '@nestjs/common';
import { HealthService } from './health.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ApiResponse as Response } from '../common/response.wrapper';

@Controller('health')
@ApiTags('General Endpoints')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  // This endpoint returns the health status of the application
  @Get()
  @ApiOperation({ summary: 'Check Health' })
  @ApiResponse({
    status: 200,
    description: 'These responses indicate that the application is healthy',
    content: {
      'application/json': {
        examples: {
          Example1: {
            summary: 'Application is healthy',
            value: new Response(true, 'Healthy'), // Example response for a healthy application
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 503,
    description:
      'These responses indicate that the application is unhealthy and some services are down',
    content: {
      'application/json': {
        examples: {
          Example1: {
            summary: 'Application is unhealthy',
            value: {
              status: 'error',
              info: {},
              error: {
                database: {
                  status: 'down',
                },
              },
              details: {
                database: {
                  status: 'down',
                },
              },
            },
          },
        },
      },
    },
  })
  async getHealth() {
    return await this.healthService.checkHealth(); // Call the checkHealth method from the HealthService
  }
}
