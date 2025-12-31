import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Client } from 'pg';

@Injectable()
export class DatabaseListener implements OnModuleInit, OnModuleDestroy {
  private client: Client;

  constructor() {
    this.client = new Client({
      host: process.env.DATABASE_HOST || 'localhost',
      port: parseInt(process.env.DATABASE_PORT, 10),
      user: process.env.DATABASE_USERNAME || 'your_user',
      password: process.env.DATABASE_PASSWORD || 'your_password',
      database: process.env.DATABASE_NAME || 'your_db',
    });
  }

  async onModuleInit() {
    // Connect to the database
    await this.client.connect();

    // Listen for notifications
    this.client.on('notification', (msg) => {
      const payload = JSON.parse(msg.payload);
      console.log('Notification received:', payload);

      // Here, you can emit events or take action
      this.handleDatabaseNotification(payload);
    });

    // Start listening to the 'order_changes' channel
    await this.client.query('LISTEN order_changes');
  }

  private handleDatabaseNotification(change: any) {
    // Business logic for handling notifications
    const { orderId, action, data } = change;
    console.log(`Order ID: ${orderId}, Action: ${action}, Data:`, data);

    // You can broadcast the change here or pass it to a gateway/service
  }

  async onModuleDestroy() {
    // Close the database connection
    await this.client.end();
  }
}
