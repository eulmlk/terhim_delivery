// otp.service.ts
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class OtpService {
  private readonly apiBaseUrl: string;
  private readonly authToken: string;

  constructor(private configService: ConfigService) {
    this.apiBaseUrl = this.configService.get('AFROMESSAGE_API_BASE_URL');
    this.authToken = this.configService.get('AFROMESSAGE_AUTH_TOKEN');
  }

  async sendOtp(phoneNumber: string, codeLength = 4, ttl = 300): Promise<any> {
    const sender = this.configService.get('AFROMESSAGE_SENDER_NAME');

    const response = await axios.get(`${this.apiBaseUrl}/challenge`, {
      headers: {
        Authorization: `Bearer ${this.authToken}`,
      },
      params: {
        // sender: sender,
        to: phoneNumber,
        len: codeLength,
        ttl: ttl,
      },
    });

    console.log(response.data);
  }

  async verifyOtp(phoneNumber: string, code: string): Promise<any> {
    try {
      const response = await axios.get(`${this.apiBaseUrl}/verify`, {
        headers: {
          Authorization: `Bearer ${this.authToken}`,
        },
        params: {
          to: phoneNumber,
          code: code,
        },
      });

      const { acknowledge, response: apiResponse } = response.data;

      if (acknowledge === 'success') {
        return {
          success: true,
          message: 'Phone number verified successfully!',
          data: apiResponse,
        };
      } else {
        return { success: false, message: 'Verification failed. Invalid OTP.' };
      }
    } catch (error) {
      throw new Error('Failed to verify OTP: ' + error.message);
    }
  }
}
