import { Injectable } from '@nestjs/common';
import { EventDto } from '../../events/dto/event.dto';
import {
  DEFAULT_CONSECUTIVE_COUNT,
  Rule,
  TriggeredRule,
} from '../../common/types/rule.types';
import { StateService } from '../../state/state.service';
import { RuleEvaluator } from './rule-evaluator.interface';
import { aggregate, compare } from './comparison.util';

@Injectable()
export class ConsecutiveEvaluator implements RuleEvaluator {
  evaluate(
    rule: Rule,
    event: EventDto,
    state: StateService,
  ): TriggeredRule | null {
    const count = rule.consecutiveCount ?? DEFAULT_CONSECUTIVE_COUNT;
    const eventType = rule.eventType ?? event.type;
    const readings = state.getConsecutiveReadings(
      event.deviceId,
      eventType,
      count,
    );

    if (readings.length < count) {
      return null;
    }

    const values = readings.map((reading) => reading.value);
    const aggregation = rule.aggregation ?? 'latest';
    const operator = rule.operator ?? 'gt';
    const threshold = rule.threshold ?? 0;

    const conditionMet =
      aggregation === 'latest'
        ? values.every((value) => compare(value, operator, threshold))
        : compare(aggregate(values, aggregation), operator, threshold);

    if (conditionMet) {
      if (!state.isAlertActive(rule.id, event.deviceId)) {
        state.activateAlert(rule.id, event.deviceId, event.timestamp);
        return this.buildTriggeredRule(rule, event.deviceId);
      }
      return null;
    }

    state.clearAlert(rule.id, event.deviceId);
    return null;
  }

  private buildTriggeredRule(rule: Rule, deviceId: string): TriggeredRule {
    return {
      ruleId: rule.id,
      ruleName: rule.name,
      deviceId,
      message: rule.alertMessage,
      action: rule.action,
      kind: rule.kind,
    };
  }
}
