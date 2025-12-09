import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { DatabaseConfigService } from './database.config';

@Module({
  imports: [
    // Import the NestConfigModule and configure it
    NestConfigModule.forRoot({
      isGlobal: true, // Make the configuration global
      envFilePath: '.env',
    }),
  ],
  providers: [DatabaseConfigService], // Provide the DatabaseConfigService
  exports: [DatabaseConfigService], // Export the DatabaseConfigService
})
export class ConfigModule {}
