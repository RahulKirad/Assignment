import {
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { EventDto } from '../../events/dto/event.dto';
import {
  Rule,
  RuleAction,
  RuleKind,
  TriggeredRule,
} from '../../common/types/rule.types';
import { RedisService } from '../../state/redis.service';
import { CreateRuleDto } from '../dto/create-rule.dto';
import { UpdateRuleDto } from '../dto/update-rule.dto';
import { RuleEngine } from '../engine/rule-engine.service';

const RULES_KEY = 'facility:rules';

const DEFAULT_RULES: Array<Omit<Rule, 'id' | 'createdAt'>> = [
  {
    name: 'High Temperature Alert',
    eventType: 'temperature',
    kind: 'consecutive',
    operator: 'gt',
    threshold: 70,
    aggregation: 'latest',
    consecutiveCount: 3,
    action: 'alert',
    alertMessage: 'Temperature exceeded 70 for 3 consecutive readings',
    enabled: true,
  },
  {
    name: 'Vibration Spike Flag',
    eventType: 'vibration',
    kind: 'spike',
    windowMs: 10_000,
    spikeMultiplier: 3,
    action: 'flag',
    alertMessage: 'Vibration spiked 3x within 10 seconds',
    enabled: true,
  },
  {
    name: 'Device Offline',
    kind: 'heartbeat',
    heartbeatTimeoutMs: 30_000,
    action: 'offline',
    alertMessage: 'No heartbeat from device for 30 seconds',
    enabled: true,
  },
];

@Injectable()
export class RuleService implements OnModuleInit {
  constructor(
    private readonly redisService: RedisService,
    private readonly ruleEngine: RuleEngine,
  ) {}

  async onModuleInit() {
    const rules = await this.findAll();
    if (rules.length === 0) {
      for (const rule of DEFAULT_RULES) {
        await this.create(rule as CreateRuleDto);
      }
    }
  }

  async findAll(): Promise<Rule[]> {
    const raw = await this.redisService.getClient().get(RULES_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as Rule[];
    return parsed.map((rule) => this.normalizeRule(rule));
  }

  async findOne(id: string): Promise<Rule> {
    const rule = (await this.findAll()).find((item) => item.id === id);
    if (!rule) {
      throw new NotFoundException(`Rule ${id} not found`);
    }
    return rule;
  }

  async create(dto: CreateRuleDto): Promise<Rule> {
    const rule: Rule = {
      id: randomUUID(),
      name: dto.name,
      deviceId: dto.deviceId || undefined,
      eventType: dto.eventType || undefined,
      kind: dto.kind,
      operator: dto.operator,
      threshold: dto.threshold,
      aggregation: dto.aggregation,
      consecutiveCount: dto.consecutiveCount,
      windowMs: dto.windowMs,
      spikeMultiplier: dto.spikeMultiplier,
      heartbeatTimeoutMs: dto.heartbeatTimeoutMs,
      action: dto.action,
      alertMessage: dto.alertMessage,
      enabled: true,
      createdAt: Date.now(),
    };

    const rules = await this.findAll();
    rules.push(rule);
    await this.saveAll(rules);
    return rule;
  }

  async update(id: string, dto: UpdateRuleDto): Promise<Rule> {
    const rules = await this.findAll();
    const index = rules.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException(`Rule ${id} not found`);
    }

    rules[index] = {
      ...rules[index],
      ...dto,
      deviceId:
        dto.deviceId === ''
          ? undefined
          : (dto.deviceId ?? rules[index].deviceId),
      eventType:
        dto.eventType === ''
          ? undefined
          : (dto.eventType ?? rules[index].eventType),
    };

    await this.saveAll(rules);
    return rules[index];
  }

  async remove(id: string): Promise<void> {
    const rules = await this.findAll();
    const filtered = rules.filter((item) => item.id !== id);
    if (filtered.length === rules.length) {
      throw new NotFoundException(`Rule ${id} not found`);
    }
    await this.saveAll(filtered);
  }

  async evaluate(event: EventDto): Promise<TriggeredRule[]> {
    const rules = await this.findAll();
    return this.ruleEngine.evaluateEvent(event, rules);
  }

  private normalizeRule(rule: Rule): Rule {
    if (rule.kind) {
      return rule;
    }

    return {
      ...rule,
      kind: 'consecutive' as RuleKind,
      action: (rule as Rule & { action?: RuleAction }).action ?? 'alert',
      consecutiveCount: rule.consecutiveCount ?? 3,
      aggregation: rule.aggregation ?? 'latest',
    };
  }

  private async saveAll(rules: Rule[]): Promise<void> {
    await this.redisService
      .getClient()
      .set(RULES_KEY, JSON.stringify(rules));
  }
}
