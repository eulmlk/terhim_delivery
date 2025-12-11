// otp.module.ts
import { Module } from '@nestjs/common';
import { OtpService } from './otp.service';
import { ConfigModule } from '@nestjs/config'; // Assuming you're using ConfigModule for environment variables

@Module({
  imports: [ConfigModule], // Import any required modules, like ConfigModule
  providers: [OtpService],
  exports: [OtpService], // Export the service to make it available in other modules
})
export class OtpModule {}
