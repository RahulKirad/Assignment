import { Module } from '@nestjs/common';
import { EventsController } from './controller/events.controller';
import { EventProducer } from './producer/event.producer';
import { StateModule } from '../state/state.module';
import { RulesModule } from '../rules/rules.module';
import { MonitoringModule } from '../monitoring/monitoring.module';

@Module({
  imports: [StateModule, RulesModule, MonitoringModule],
  controllers: [EventsController],
  providers: [EventProducer],
})
export class EventsModule {}
