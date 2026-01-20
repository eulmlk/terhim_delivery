import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { MakePaymentDto } from './dto/make-payment.dto';
import { Order } from 'src/domain/order.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/domain/user.entity';
import axios from 'axios';
import { validate as isValidUUID } from 'uuid';
import { Payment } from 'src/domain/payment.entity';
import { Activity } from 'src/domain/activity.entity';
import { GeolocationService } from 'src/geolocation/geolocation.service';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    @InjectRepository(Activity)
    private readonly activityRepository: Repository<Activity>,
    private readonly geolocationService: GeolocationService,
  ) {}

  async makePayment(userId: any, makePaymentDto: MakePaymentDto) {
    // Validate user ID
    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    // Fetch user details
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Validate order ID
    if (!isValidUUID(makePaymentDto.orderId)) {
      throw new BadRequestException('Invalid order ID');
    }

    // Fetch order details
    const order = await this.orderRepository.findOne({
      where: { id: makePaymentDto.orderId },
      relations: ['items', 'items.menuItem', 'items.menuItem.restaurant'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.status === 'completed') {
      throw new BadRequestException('Order has already been paid for');
    }

    if (order.status === 'cancelled') {
      throw new BadRequestException('Order has been cancelled');
    }

    const existingPayment = await this.paymentRepository.findOne({
      where: { order },
    });

    if (existingPayment) {
      throw new BadRequestException('Payment has already been initiated');
    }

    const txRef = `order-${order.id}-${Date.now()}`; // Generate transaction reference
    const callbackUrl =
      process.env.API_BASE + '/payment/callback' + '?txRef=' + txRef; // Callback URL

    const totalAmount = await this.geolocationService.calculateTotalAmount(
      order.id,
    );

    // Prepare request payload
    const payload = {
      amount: totalAmount,
      currency: 'ETB',
      first_name: user.firstName,
      last_name: user.lastName,
      phone_number: user.phoneNumber,
      tx_ref: txRef,
      callback_url: callbackUrl,
      meta: {
        hide_receipt: 'true',
      },
    };

    try {
      // Make API request to initialize payment
      const response = await axios.post(
        process.env.CHAPA_INITIALIZE_URL,
        payload,
        {
          headers: {
            Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY}`,
            'Content-Type': 'application/json',
          },
        },
      );

      if (response.data.status === 'success') {
        const payment = this.paymentRepository.create({
          order: order,
          amount: totalAmount,
          status: 'pending',
          paymentDate: new Date(),
        });

        await this.paymentRepository.save(payment);

        return {
          checkoutUrl: response.data.data.checkout_url,
          txRef: txRef,
        };
      }

      throw new InternalServerErrorException('Payment failed');
    } catch (error) {
      console.error(error);
      console.error(error.response);
      console.error(error.response.data);
      throw new InternalServerErrorException('Payment failed');
    }
  }

  async verifyPayment(txRef: string) {
    const orderId = txRef.split('-').slice(1, -1).join('-');
    console.log(txRef, orderId);

    if (!isValidUUID(orderId)) {
      throw new BadRequestException('Invalid order ID');
    }

    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['user'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const payment = await this.paymentRepository.findOne({
      where: { order: { id: orderId } },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status === 'completed') {
      return 'Payment has been completed';
    }

    try {
      // Make API request to verify payment
      const response = await axios.get(
        `${process.env.CHAPA_VERIFY_URL}/${txRef}`,
        {
          headers: {
            Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY}`,
          },
        },
      );
      const result = response.data;
      if (result.status === 'success') {
        payment.status = 'completed'; // Update payment status
        await this.paymentRepository.save(payment); // Save the updated payment

        const activity = this.activityRepository.create({
          user: order.user,
          action: `Paid for order ${order.id}`,
          performedAt: new Date(),
        });

        await this.activityRepository.save(activity);

        return result.data; // Return transaction details
      } else {
        throw new BadRequestException('Payment verification failed');
      }
    } catch (error) {
      console.error(error);
      console.error(error.response);
      console.error(error.response.data);

      throw new BadRequestException(error.response.data.message);
    }
  }
}
