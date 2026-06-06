import { Injectable } from '@nestjs/common';
import { EventDto } from '../../events/dto/event.dto';
import {
  Rule,
  RuleKind,
  TriggeredRule,
} from '../../common/types/rule.types';
import { StateService } from '../../state/state.service';
import { ConsecutiveEvaluator } from '../evaluator/consecutive.evaluator';
import { SpikeEvaluator } from '../evaluator/spike.evaluator';
import { HeartbeatEvaluator } from '../evaluator/heartbeat.evaluator';
import { RuleEvaluator } from '../evaluator/rule-evaluator.interface';

@Injectable()
export class RuleEngine {
  private readonly evaluators: Map<RuleKind, RuleEvaluator>;

  constructor(
    private readonly stateService: StateService,
    private readonly consecutiveEvaluator: ConsecutiveEvaluator,
    private readonly spikeEvaluator: SpikeEvaluator,
    private readonly heartbeatEvaluator: HeartbeatEvaluator,
  ) {
    this.evaluators = new Map<RuleKind, RuleEvaluator>([
      ['consecutive', this.consecutiveEvaluator],
      ['spike', this.spikeEvaluator],
    ]);
  }

  evaluateEvent(event: EventDto, rules: Rule[]): TriggeredRule[] {
    const triggered: TriggeredRule[] = [];

    for (const rule of rules) {
      if (!rule.enabled || rule.kind === 'heartbeat') {
        continue;
      }

      if (!this.matchesFilters(rule, event)) {
        continue;
      }

      const evaluator = this.evaluators.get(rule.kind);
      if (!evaluator) {
        continue;
      }

      const result = evaluator.evaluate(rule, event, this.stateService);
      if (result) {
        triggered.push(result);
      }
    }

    this.clearHeartbeatAlertsForDevice(event, rules);

    return triggered;
  }

  evaluateHeartbeats(rules: Rule[], now: number): TriggeredRule[] {
    const triggered: TriggeredRule[] = [];
    const heartbeatRules = rules.filter(
      (rule) => rule.enabled && rule.kind === 'heartbeat',
    );

    if (heartbeatRules.length === 0) {
      return triggered;
    }

    const devices = this.resolveHeartbeatTargets(heartbeatRules);

    for (const rule of heartbeatRules) {
      const targets = rule.deviceId ? [rule.deviceId] : devices;

      for (const deviceId of targets) {
        const result = this.heartbeatEvaluator.evaluateOffline(
          rule,
          deviceId,
          now,
          this.stateService,
        );

        if (result) {
          triggered.push(result);
        }
      }
    }

    return triggered;
  }

  private clearHeartbeatAlertsForDevice(event: EventDto, rules: Rule[]): void {
    for (const rule of rules) {
      if (!rule.enabled || rule.kind !== 'heartbeat') {
        continue;
      }

      if (rule.deviceId && rule.deviceId !== event.deviceId) {
        continue;
      }

      this.heartbeatEvaluator.onHeartbeatReceived(
        rule,
        event.deviceId,
        this.stateService,
      );
    }
  }

  private resolveHeartbeatTargets(rules: Rule[]): string[] {
    const scopedDevices = rules
      .map((rule) => rule.deviceId)
      .filter((deviceId): deviceId is string => Boolean(deviceId));

    if (scopedDevices.length > 0) {
      return [...new Set(scopedDevices)];
    }

    return this.stateService.getAllMonitoredDevices();
  }

  private matchesFilters(rule: Rule, event: EventDto): boolean {
    if (rule.deviceId && rule.deviceId !== event.deviceId) {
      return false;
    }

    if (rule.eventType && rule.eventType !== event.type) {
      return false;
    }

    return true;
  }
}
