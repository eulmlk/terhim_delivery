import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from './config/config.module';
import { DatabaseConfigService } from './config/database.config';
import { HealthModule } from './health/health.module';
import { UserModule } from './user/user.module';
import { RedisModule } from './redis/redis.module';
import { JwtService } from './jwt/jwt.service';
import { JwtModule } from './jwt/jwt.module';
import { OtpService } from './otp/otp.service';
import { OtpModule } from './otp/otp.module';
import { OrderModule } from './order/order.module';
import { DriverModule } from './driver/driver.module';
import { RestaurantModule } from './restaurant/restaurant.module';
import { AdminModule } from './admin/admin.module';
import { InitModule } from './init/init.module';
import { InitService } from './init/init.service';
import { AdminService } from './admin/admin.service';
import { MenuModule } from './menu/menu.module';
import { PaymentModule } from './payment/payment.module';
import { CloudModule } from './cloud/cloud.module';
import { ProfileModule } from './profile/profile.module';
import { ReportsModule } from './reports/reports.module';
import { RatingsModule } from './ratings/ratings.module';

@Module({
  imports: [
    ConfigModule, // Import the ConfigModule
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule], // Import the ConfigModule for the TypeOrmModule
      inject: [DatabaseConfigService], // Inject the DatabaseConfigService
      useFactory: (dbConfig: DatabaseConfigService) => ({
        type: 'postgres', // Set the database type to PostgreSQL
        host: dbConfig.host, // Set the database host
        port: dbConfig.port, // Set the database port
        username: dbConfig.username, // Set the database username
        password: dbConfig.password, // Set the database password
        database: dbConfig.database, // Set the database name
        entities: [__dirname + '/**/*.entity{.ts,.js}'], // Specify the entities to be used by TypeORM
        synchronize: true, // Disable in production - this option synchronizes the database schema with the entities
        ssl: {
          rejectUnauthorized: false,
        },
      }),
    }),
    HealthModule,
    UserModule,
    RedisModule,
    JwtModule,
    OtpModule,
    OrderModule,
    DriverModule,
    RestaurantModule,
    AdminModule,
    InitModule,
    MenuModule,
    PaymentModule,
    CloudModule,
    ProfileModule,
    ReportsModule,
    RatingsModule,
  ],
  providers: [JwtService, OtpService, InitService],
})
export class AppModule {}
