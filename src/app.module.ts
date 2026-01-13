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
import { MenuModule } from './menu/menu.module';
import { PaymentModule } from './payment/payment.module';
import { CloudModule } from './cloud/cloud.module';
import { ProfileModule } from './profile/profile.module';
import { ReportsModule } from './reports/reports.module';
import { RatingsModule } from './ratings/ratings.module';
import { BlogModule } from './blog/blog.module';
import { GeolocationModule } from './geolocation/geolocation.module';
import { DiscountModule } from './discount/discount.module';
import { MessagesModule } from './messages/messages.module';
import { EventsController } from './events/events.controller';
import { EventsModule } from './events/events.module';
import { Messages2Controller } from './messages2/messages2.controller';
import { Messages2Module } from './messages2/messages2.module';
import { Events2Module } from './events2/events2.module';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [DatabaseConfigService],
      useFactory: (dbConfig: DatabaseConfigService) => ({
        type: 'postgres',
        host: dbConfig.host,
        port: dbConfig.port,
        username: dbConfig.username,
        password: dbConfig.password,
        database: dbConfig.database,
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: true, // Disable in production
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
    BlogModule,
    GeolocationModule,
    DiscountModule,
    MessagesModule,
    EventsModule,
    Messages2Module,
    Events2Module,
  ],
  providers: [JwtService, OtpService, InitService],
  controllers: [EventsController, Messages2Controller],
})
export class AppModule {}
