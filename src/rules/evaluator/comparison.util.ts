import {
  RuleAggregation,
  RuleOperator,
} from '../../common/types/rule.types';

export function compare(
  value: number,
  operator: RuleOperator,
  threshold: number,
): boolean {
  switch (operator) {
    case 'gt':
      return value > threshold;
    case 'lt':
      return value < threshold;
    case 'gte':
      return value >= threshold;
    case 'lte':
      return value <= threshold;
    case 'eq':
      return value === threshold;
    default:
      return false;
  }
}

export function aggregate(
  values: number[],
  aggregation: RuleAggregation,
): number {
  if (values.length === 0) {
    return 0;
  }

  switch (aggregation) {
    case 'avg':
      return values.reduce((sum, value) => sum + value, 0) / values.length;
    case 'max':
      return Math.max(...values);
    case 'min':
      return Math.min(...values);
    case 'latest':
      return values[values.length - 1];
    default:
      return values[values.length - 1];
  }
}
