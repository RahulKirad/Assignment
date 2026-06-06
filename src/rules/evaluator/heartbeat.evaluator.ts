import { Injectable } from '@nestjs/common';
import {
  DEFAULT_HEARTBEAT_TIMEOUT_MS,
  Rule,
  TriggeredRule,
} from '../../common/types/rule.types';
import { StateService } from '../../state/state.service';

@Injectable()
export class HeartbeatEvaluator {
  evaluateOffline(
    rule: Rule,
    deviceId: string,
    now: number,
    state: StateService,
  ): TriggeredRule | null {
    const timeout = rule.heartbeatTimeoutMs ?? DEFAULT_HEARTBEAT_TIMEOUT_MS;
    const lastSeen = state.getLastHeartbeat(deviceId);

    if (!lastSeen) {
      return null;
    }

    const elapsed = now - lastSeen;
    const conditionMet = elapsed >= timeout;

    if (conditionMet) {
      if (!state.isAlertActive(rule.id, deviceId)) {
        state.activateAlert(rule.id, deviceId, now);
        return {
          ruleId: rule.id,
          ruleName: rule.name,
          deviceId,
          message: rule.alertMessage,
          action: rule.action,
          kind: rule.kind,
        };
      }
      return null;
    }

    state.clearAlert(rule.id, deviceId);
    return null;
  }

  onHeartbeatReceived(
    rule: Rule,
    deviceId: string,
    state: StateService,
  ): void {
    state.clearAlert(rule.id, deviceId);
  }
}
