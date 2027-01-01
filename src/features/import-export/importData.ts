import type { z } from 'zod';
import { CsvError, recordsFromCsv } from '../../lib/csv';
import { inventorySchema, userSchema } from '../../schemas/data';
import type { InventoryRecord, UserRecord } from '../../types/datasets';

function validatedRow<TSchema extends z.ZodType>(
  schema: TSchema,
  value: unknown,
  row: number,
): z.infer<TSchema> {
  const result = schema.safeParse(value);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'record'}: ${issue.message}`)
      .join('; ');
    throw new CsvError(details, row);
  }
  return result.data;
}

function parseBoolean(value: string, row: number, field: string) {
  const normalized = value?.toLocaleLowerCase();
  if (normalized === 'true') return true;
  if (normalized === 'false') return false;
  throw new CsvError(`${field}: expected "true" or "false".`, row);
}

export function parseUserCsv(text: string): UserRecord[] {
  return recordsFromCsv(text, (raw, row) =>
    validatedRow(
      userSchema,
      {
        ...raw,
        active: parseBoolean(raw.active, row, 'active'),
      },
      row,
    ),
  );
}

export function parseInventoryCsv(text: string): InventoryRecord[] {
  return recordsFromCsv(text, (raw, row) =>
    validatedRow(
      inventorySchema,
      {
        ...raw,
        price: Number(raw.price),
        stock: Number(raw.stock),
        available: parseBoolean(raw.available, row, 'available'),
      },
      row,
    ),
  );
}
