import { describe, expect, it } from 'vitest';
import { applyFilters, matchesCondition } from './filters';

const rows = [
  { name: 'Avery Chen', price: 10, stock: 2, createdAt: '2025-01-01', active: true },
  { name: 'Maya Patel', price: 25, stock: 0, createdAt: '2025-02-10', active: false },
];

describe('filter predicates', () => {
  it('combines conditions with AND semantics', () => {
    expect(
      applyFilters(rows, [
        { id: 'name', field: 'name', operator: 'contains', value: 'a' },
        { id: 'active', field: 'active', operator: 'equals', value: 'true' },
      ]),
    ).toEqual([rows[0]]);
  });

  it('supports inclusive numeric and date ranges', () => {
    expect(
      matchesCondition(rows[1], {
        id: 'price',
        field: 'price',
        operator: 'between',
        value: '20',
        valueTo: '25',
      }),
    ).toBe(true);
    expect(
      applyFilters(rows, [
        {
          id: 'date',
          field: 'createdAt',
          operator: 'between',
          value: '2025-02-01',
          valueTo: '2025-03-01',
        },
      ]),
    ).toEqual([rows[1]]);
  });

  it('does not coerce invalid numeric filters into matches', () => {
    expect(
      matchesCondition(rows[0], {
        id: 'invalid',
        field: 'price',
        operator: 'gt',
        value: 'not-a-number',
      }),
    ).toBe(false);
  });
});
