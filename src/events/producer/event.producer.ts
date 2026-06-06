import { Injectable } from '@nestjs/common';
import { RedisService } from '../../state/redis.service';

@Injectable()
export class EventProducer {
  constructor(private readonly redisService: RedisService) {}

  async publish(event: any) {
    const redis = this.redisService.getClient();

    await redis.xadd('facility-events', '*', 'payload', JSON.stringify(event));

    return {
      message: 'Event queued successfully',
    };
  }
}
