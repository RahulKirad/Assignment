import { Body, Controller, Post } from '@nestjs/common';
import { EventDto } from '../dto/event.dto';
import { EventProducer } from '../producer/event.producer';
import { StateService } from '../../state/state.service';
import { RuleService } from '../../rules/service/rule.service';
import { MonitoringGateway } from '../../monitoring/websocket.gateway';

@Controller('events')
export class EventsController {
  constructor(
    private readonly producer: EventProducer,
    private readonly stateService: StateService,
    private readonly ruleService: RuleService,
    private readonly gateway: MonitoringGateway,
  ) {}

  @Post()
  async create(@Body() event: EventDto) {
    await this.producer.publish(event);

    const readings = this.stateService.addReading(
      event.deviceId,
      event.type,
      event.value,
      event.timestamp,
    );

    this.gateway.sendEvent(event);

    const triggered = await this.ruleService.evaluate(event);

    for (const alert of triggered) {
      this.gateway.sendAlert(alert);
    }

    return {
      success: true,
      readings,
      alertTriggered: triggered.length > 0,
      triggeredRules: triggered,
    };
  }
}
