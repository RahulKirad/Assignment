import { Injectable } from '@nestjs/common';
import { READING_RETENTION_MS } from '../common/types/rule.types';

export interface TimestampedReading {
  value: number;
  timestamp: number;
}

export interface RuleAlertState {
  active: boolean;
  lastTriggeredAt?: number;
}

@Injectable()
export class StateService {
  private readonly readings = new Map<string, TimestampedReading[]>();
  private readonly heartbeats = new Map<string, number>();
  private readonly alertStates = new Map<string, RuleAlertState>();

  buildStateKey(deviceId: string, eventType: string): string {
    return `${deviceId}:${eventType}`;
  }

  buildAlertKey(ruleId: string, deviceId: string): string {
    return `${ruleId}:${deviceId}`;
  }

  addReading(
    deviceId: string,
    eventType: string,
    value: number,
    timestamp: number,
  ): TimestampedReading[] {
    const key = this.buildStateKey(deviceId, eventType);
    const buffer = this.readings.get(key) ?? [];

    buffer.push({ value, timestamp });

    const cutoff = timestamp - READING_RETENTION_MS;
    const trimmed = buffer.filter((reading) => reading.timestamp >= cutoff);

    this.readings.set(key, trimmed);
    this.heartbeats.set(deviceId, timestamp);

    return trimmed;
  }

  getConsecutiveReadings(
    deviceId: string,
    eventType: string,
    count: number,
  ): TimestampedReading[] {
    const buffer = this.readings.get(this.buildStateKey(deviceId, eventType)) ?? [];
    return buffer.slice(-count);
  }

  getReadingsInWindow(
    deviceId: string,
    eventType: string,
    windowMs: number,
    now: number,
  ): TimestampedReading[] {
    const buffer = this.readings.get(this.buildStateKey(deviceId, eventType)) ?? [];
    const cutoff = now - windowMs;
    return buffer.filter((reading) => reading.timestamp >= cutoff);
  }

  getLastHeartbeat(deviceId: string): number | undefined {
    return this.heartbeats.get(deviceId);
  }

  getAllMonitoredDevices(): string[] {
    return [...this.heartbeats.keys()];
  }

  isAlertActive(ruleId: string, deviceId: string): boolean {
    return (
      this.alertStates.get(this.buildAlertKey(ruleId, deviceId))?.active ?? false
    );
  }

  activateAlert(ruleId: string, deviceId: string, timestamp: number): void {
    this.alertStates.set(this.buildAlertKey(ruleId, deviceId), {
      active: true,
      lastTriggeredAt: timestamp,
    });
  }

  clearAlert(ruleId: string, deviceId: string): void {
    const key = this.buildAlertKey(ruleId, deviceId);
    const existing = this.alertStates.get(key);

    if (existing) {
      this.alertStates.set(key, { ...existing, active: false });
    }
  }
}
