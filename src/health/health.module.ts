import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus'; // Import TerminusModule
import { HealthService } from './health.service';
import { HealthController } from './health.controller';

@Module({
  imports: [TerminusModule], // Import the TerminusModule
  providers: [HealthService], // Declare HealthService as a provider
  controllers: [HealthController], // Declare HealthController as a controller
})
export class HealthModule {}
