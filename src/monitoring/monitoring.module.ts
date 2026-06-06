import { Module } from '@nestjs/common';
import { MonitoringGateway } from './websocket.gateway';

@Module({
  providers: [MonitoringGateway],
  exports: [MonitoringGateway],
})
export class MonitoringModule {}
