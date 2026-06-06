import { Module } from '@nestjs/common';
import { StateModule } from '../state/state.module';
import { MonitoringModule } from '../monitoring/monitoring.module';
import { RulesController } from './controller/rules.controller';
import { RuleService } from './service/rule.service';
import { RuleEngine } from './engine/rule-engine.service';
import { ConsecutiveEvaluator } from './evaluator/consecutive.evaluator';
import { SpikeEvaluator } from './evaluator/spike.evaluator';
import { HeartbeatEvaluator } from './evaluator/heartbeat.evaluator';
import { HeartbeatMonitorService } from './heartbeat-monitor.service';

@Module({
  imports: [StateModule, MonitoringModule],
  controllers: [RulesController],
  providers: [
    RuleService,
    RuleEngine,
    ConsecutiveEvaluator,
    SpikeEvaluator,
    HeartbeatEvaluator,
    HeartbeatMonitorService,
  ],
  exports: [RuleService, RuleEngine],
})
export class RulesModule {}
