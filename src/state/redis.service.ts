import { Injectable } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService {
  private readonly redis: Redis;

  constructor() {
    this.redis = new Redis({
      host: 'localhost',
      port: 6379,
    });

    this.redis.on('connect', () => {
      console.log('✅ Redis Connected');
    });

    this.redis.on('error', (err) => {
      console.log('❌ Redis Error:', err);
    });
  }

  getClient() {
    return this.redis;
  }
}
