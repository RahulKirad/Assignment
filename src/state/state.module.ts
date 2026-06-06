import { Module } from '@nestjs/common';
import { RedisService } from './redis.service';
import { StateService } from './state.service';

@Module({
  providers: [RedisService, StateService],
  exports: [RedisService, StateService],
})
export class StateModule {}
