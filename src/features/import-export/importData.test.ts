import { describe, expect, it } from 'vitest';
import { parseInventoryCsv, parseUserCsv } from './importData';

describe('validated CSV import', () => {
  it('coerces inventory numbers and booleans before schema validation', () => {
    const records = parseInventoryCsv(
      'id,name,category,price,stock,available,updatedAt,sku\np1,Lamp,Lighting,49.5,3,true,2025-01-01,L-1',
    );
    expect(records[0]).toMatchObject({ price: 49.5, stock: 3, available: true });
  });

  it('reports the row and invalid field', () => {
    expect(() =>
      parseUserCsv(
        'id,name,email,role,status,createdAt,team,active\nu1,A,not-email,Admin,Active,2025-01-01,Ops,true',
      ),
    ).toThrow(/name/);
  });

  it('rejects ambiguous boolean values instead of treating them as false', () => {
    expect(() =>
      parseInventoryCsv(
        'id,name,category,price,stock,available,updatedAt,sku\np1,Lamp,Lighting,49.5,3,yes,2025-01-01,L-1',
      ),
    ).toThrow(/available/);
  });
});
