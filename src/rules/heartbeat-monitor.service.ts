import {
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { HEARTBEAT_CHECK_INTERVAL_MS } from '../common/types/rule.types';
import { MonitoringGateway } from '../monitoring/websocket.gateway';
import { RuleEngine } from './engine/rule-engine.service';
import { RuleService } from './service/rule.service';

@Injectable()
export class HeartbeatMonitorService implements OnModuleInit, OnModuleDestroy {
  private timer?: NodeJS.Timeout;

  constructor(
    private readonly ruleService: RuleService,
    private readonly ruleEngine: RuleEngine,
    private readonly gateway: MonitoringGateway,
  ) {}

  onModuleInit(): void {
    this.timer = setInterval(() => {
      void this.checkHeartbeats();
    }, HEARTBEAT_CHECK_INTERVAL_MS);
  }

  onModuleDestroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }

  private async checkHeartbeats(): Promise<void> {
    const rules = await this.ruleService.findAll();
    const triggered = this.ruleEngine.evaluateHeartbeats(rules, Date.now());

    for (const alert of triggered) {
      this.gateway.sendAlert(alert);
    }
  }
}
