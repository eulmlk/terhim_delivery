import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis, { RedisOptions } from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private redisClient: Redis;

  constructor(private readonly configService: ConfigService) {}

  // Called when the module is initialized
  async onModuleInit() {
    const host = this.configService.get<string>('REDIS_HOST', '0.0.0.0');
    const port = this.configService.get<number>('REDIS_PORT', 0);
    const username = this.configService.get<string>('REDIS_USERNAME');
    const password = this.configService.get<string>('REDIS_PASSWORD');

    // Create Redis client configuration
    const redisOptions: RedisOptions = {
      host,
      port,
    };

    // Conditionally set username and password
    if (username) {
      redisOptions.username = username;
    }
    if (password) {
      redisOptions.password = password;
    }

    // Create a new Redis client
    this.redisClient = new Redis(redisOptions);

    // Log a message when connected to Redis
    this.redisClient.on('connect', () => {
      console.log(`Connected to Redis at ${host}:${port}`);
    });

    // Log an error message if there is a Redis connection error
    this.redisClient.on('error', (error) => {
      console.error('Redis connection error:', error);
    });
  }

  // Called when the module is destroyed
  async onModuleDestroy() {
    // Quit the Redis client
    await this.redisClient.quit();
  }

  // Set a key-value pair in Redis with an optional time-to-live (TTL)
  async set(key: string, value: string, ttlInSeconds: number): Promise<void> {
    await this.redisClient.set(key, value, 'EX', ttlInSeconds);
  }

  // Get the value associated with a key in Redis
  async get(key: string): Promise<string | null> {
    return await this.redisClient.get(key);
  }

  // Delete a key-value pair from Redis
  async delete(key: string): Promise<void> {
    await this.redisClient.del(key);
  }

  // Check if a key exists in Redis
  async exists(key: string): Promise<boolean> {
    const result = await this.redisClient.exists(key);
    return result === 1;
  }

  async addToSet(key: string, value: string) {
    await this.redisClient.sadd(key, value);
  }

  async removeFromSet(key: string, value: string) {
    await this.redisClient.srem(key, value);
  }

  async getSet(key: string): Promise<string[]> {
    return await this.redisClient.smembers(key);
  }

  async keys(pattern: string): Promise<string[]> {
    return await this.redisClient.keys(pattern);
  }
}
