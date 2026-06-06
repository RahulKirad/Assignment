import {
  RuleAction,
  RuleAggregation,
  RuleKind,
  RuleOperator,
} from '../../common/types/rule.types';

export class UpdateRuleDto {
  name?: string;
  deviceId?: string;
  eventType?: string;
  kind?: RuleKind;
  operator?: RuleOperator;
  threshold?: number;
  aggregation?: RuleAggregation;
  consecutiveCount?: number;
  windowMs?: number;
  spikeMultiplier?: number;
  heartbeatTimeoutMs?: number;
  action?: RuleAction;
  alertMessage?: string;
  enabled?: boolean;
}
