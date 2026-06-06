import { Injectable } from '@nestjs/common';
import { EventDto } from '../../events/dto/event.dto';
import {
  DEFAULT_SPIKE_MULTIPLIER,
  DEFAULT_WINDOW_MS,
  Rule,
  TriggeredRule,
} from '../../common/types/rule.types';
import { StateService } from '../../state/state.service';
import { RuleEvaluator } from './rule-evaluator.interface';

@Injectable()
export class SpikeEvaluator implements RuleEvaluator {
  evaluate(
    rule: Rule,
    event: EventDto,
    state: StateService,
  ): TriggeredRule | null {
    const windowMs = rule.windowMs ?? DEFAULT_WINDOW_MS;
    const multiplier = rule.spikeMultiplier ?? DEFAULT_SPIKE_MULTIPLIER;
    const eventType = rule.eventType ?? event.type;
    const readings = state.getReadingsInWindow(
      event.deviceId,
      eventType,
      windowMs,
      event.timestamp,
    );

    if (readings.length < 2) {
      return null;
    }

    const values = readings.map((reading) => reading.value);
    const baseline =
      values.reduce((sum, value) => sum + value, 0) / values.length;
    const spikeDetected = values.some((value) => value >= baseline * multiplier);

    if (spikeDetected) {
      if (!state.isAlertActive(rule.id, event.deviceId)) {
        state.activateAlert(rule.id, event.deviceId, event.timestamp);
        return {
          ruleId: rule.id,
          ruleName: rule.name,
          deviceId: event.deviceId,
          message: rule.alertMessage,
          action: rule.action,
          kind: rule.kind,
        };
      }
      return null;
    }

    state.clearAlert(rule.id, event.deviceId);
    return null;
  }
}
