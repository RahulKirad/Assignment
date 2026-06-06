export type RuleOperator = 'gt' | 'lt' | 'gte' | 'lte' | 'eq';

export type RuleAggregation = 'avg' | 'max' | 'min' | 'latest';

export type RuleKind = 'consecutive' | 'spike' | 'heartbeat';

export type RuleAction = 'alert' | 'flag' | 'offline';

export interface Rule {
  id: string;
  name: string;
  deviceId?: string;
  eventType?: string;
  kind: RuleKind;
  operator?: RuleOperator;
  threshold?: number;
  aggregation?: RuleAggregation;
  consecutiveCount?: number;
  windowMs?: number;
  spikeMultiplier?: number;
  heartbeatTimeoutMs?: number;
  action: RuleAction;
  alertMessage: string;
  enabled: boolean;
  createdAt: number;
}

export interface TriggeredRule {
  ruleId: string;
  ruleName: string;
  deviceId: string;
  message: string;
  action: RuleAction;
  kind: RuleKind;
}

export const DEFAULT_CONSECUTIVE_COUNT = 3;
export const DEFAULT_WINDOW_MS = 10_000;
export const DEFAULT_HEARTBEAT_TIMEOUT_MS = 30_000;
export const DEFAULT_SPIKE_MULTIPLIER = 3;
export const HEARTBEAT_CHECK_INTERVAL_MS = 5_000;
export const READING_RETENTION_MS = 5 * 60 * 1000;
