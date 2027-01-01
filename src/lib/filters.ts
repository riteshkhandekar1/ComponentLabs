import type { FilterCondition } from '../types/filters';

function asComparable(value: unknown) {
  if (typeof value === 'number') return value;
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'boolean') return value ? 1 : 0;
  return String(value).toLocaleLowerCase();
}

export function matchesCondition<TData extends object>(
  row: TData,
  condition: FilterCondition<TData>,
) {
  const rawValue = row[condition.field];
  const value = String(rawValue ?? '').toLocaleLowerCase();
  const expected = condition.value.toLocaleLowerCase();

  switch (condition.operator) {
    case 'contains':
      return value.includes(expected);
    case 'startsWith':
      return value.startsWith(expected);
    case 'equals':
      return value === expected;
    case 'gt':
    case 'gte':
    case 'lt':
    case 'lte': {
      const left = asComparable(rawValue);
      const right =
        typeof rawValue === 'number'
          ? Number(condition.value)
          : typeof rawValue === 'boolean'
            ? Number(condition.value === 'true')
            : asComparable(condition.value);
      if (typeof left === 'number' && typeof right === 'number') {
        if (Number.isNaN(right)) return false;
        if (condition.operator === 'gt') return left > right;
        if (condition.operator === 'gte') return left >= right;
        if (condition.operator === 'lt') return left < right;
        return left <= right;
      }
      if (typeof left === 'string' && typeof right === 'string') {
        if (condition.operator === 'gt') return left > right;
        if (condition.operator === 'gte') return left >= right;
        if (condition.operator === 'lt') return left < right;
        return left <= right;
      }
      return false;
    }
    case 'between': {
      if (!condition.valueTo) return false;
      const left = asComparable(rawValue);
      const start =
        typeof rawValue === 'number' ? Number(condition.value) : asComparable(condition.value);
      const end =
        typeof rawValue === 'number' ? Number(condition.valueTo) : asComparable(condition.valueTo);
      return typeof left === 'number' && typeof start === 'number' && typeof end === 'number'
        ? left >= start && left <= end
        : left >= String(start) && left <= String(end);
    }
    case 'before':
      return String(rawValue).localeCompare(condition.value) < 0;
    case 'after':
      return String(rawValue).localeCompare(condition.value) > 0;
  }
}

export function applyFilters<TData extends object>(
  data: TData[],
  conditions: FilterCondition<TData>[],
) {
  if (conditions.length === 0) return data;
  return data.filter((row) => conditions.every((condition) => matchesCondition(row, condition)));
}
