// otp.service.ts
import { Injectable } from '@nestjs/common';
import * as Twilio from 'twilio';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class OtpService {
  private twilioClient: Twilio.Twilio;

  constructor(private configService: ConfigService) {
    // Initialize Twilio client with your account SID and Auth Token
    this.twilioClient = Twilio(
      this.configService.get('TWILIO_ACCOUNT_SID'),
      this.configService.get('TWILIO_AUTH_TOKEN'),
    );
  }

  // Send OTP to a phone number
  async sendOtp(phoneNumber: string): Promise<any> {
    try {
      const serviceSid = this.configService.get('TWILIO_VERIFY_SERVICE_SID');
      const verification = await this.twilioClient.verify
        .services(serviceSid)
        .verifications.create({ to: phoneNumber, channel: 'sms' }); // You can use 'call' for voice verification

      return verification.status; // "pending" means OTP is sent
    } catch (error) {
      throw new Error('Failed to send OTP: ' + error.message);
    }
  }

  // Verify the OTP entered by the user
  async verifyOtp(phoneNumber: string, code: string): Promise<any> {
    try {
      const serviceSid = this.configService.get('TWILIO_VERIFY_SERVICE_SID');
      const verificationCheck = await this.twilioClient.verify
        .services(serviceSid)
        .verificationChecks.create({ to: phoneNumber, code });

      if (verificationCheck.status === 'approved') {
        return {
          success: true,
          message: 'Phone number verified successfully!',
        };
      } else {
        return { success: false, message: 'Verification failed. Invalid OTP.' };
      }
    } catch (error) {
      throw new Error('Failed to verify OTP: ' + error.message);
    }
  }
}
