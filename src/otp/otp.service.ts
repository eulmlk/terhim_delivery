import {
  Injectable,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { response } from 'express';
import * as FormData from 'form-data';

@Injectable()
export class OtpService {
  private readonly apiBaseUrl: string;
  private readonly apiSecret: string;
  private readonly apiDevice: string;

  constructor(private configService: ConfigService) {
    this.apiBaseUrl = this.configService.get<string>('HAHU_API_BASE_URL');
    this.apiSecret = this.configService.get<string>('HAHU_API_SECRET');
    this.apiDevice = this.configService.get<string>('HAHU_API_DEVICE');
  }

  async sendOtp(phoneNumber: string, otp: string): Promise<string> {
    try {
      // Create a FormData instance and append payload data
      const formData = new FormData();
      formData.append('secret', this.apiSecret);
      formData.append('type', 'sms');
      formData.append('message', `Your OTP is ${otp}`);
      formData.append('phone', phoneNumber);
      formData.append('expire', '300');
      formData.append('mode', 'devices');
      formData.append('device', this.apiDevice);
      formData.append('sim', '1');

      console.log('Sending OTP with payload:', formData);

      const response = await axios.post(
        `${this.apiBaseUrl}/send/otp`,
        formData,
        {
          headers: formData.getHeaders(), // Automatically sets Content-Type and boundary
        },
      );

      console.log('API Response:', response.data);
      console.log('API Response Status:', response.data.status);
      console.log(!response.data || response.data.status !== 200);

      if (!response.data || response.data.status !== 200) {
        throw new InternalServerErrorException(
          response.data?.message || 'Failed to send OTP',
        );
      }

      return response.data.data.otp.toString();
    } catch (error) {
      console.error('Error occurred while sending OTP:', error.response?.data);
      throw new HttpException(
        error.response?.data?.message || 'Failed to send OTP',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    return '';
  }
}
