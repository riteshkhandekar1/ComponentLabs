import { z } from 'zod';

export const userSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2),
  email: z.email(),
  role: z.enum(['Admin', 'Editor', 'Viewer']),
  status: z.enum(['Active', 'Invited', 'Suspended']),
  createdAt: z.iso.date(),
  team: z.string().trim().min(2),
  active: z.boolean(),
});

export const inventorySchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2),
  category: z.string().trim().min(2),
  price: z.number().nonnegative(),
  stock: z.number().int().nonnegative(),
  available: z.boolean(),
  updatedAt: z.iso.date(),
  sku: z.string().trim().min(1),
});

export const savedViewSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1).max(60),
  dataset: z.enum(['users', 'inventory']),
  sorting: z.array(z.object({ id: z.string(), desc: z.boolean() })),
  columnVisibility: z.record(z.string(), z.boolean()),
  filters: z.array(
    z.object({
      id: z.string(),
      field: z.string(),
      operator: z.enum([
        'contains',
        'equals',
        'startsWith',
        'gt',
        'gte',
        'lt',
        'lte',
        'between',
        'before',
        'after',
      ]),
      value: z.string(),
      valueTo: z.string().optional(),
    }),
  ),
  pageSize: z.number().int().positive().max(1000),
  createdAt: z.string(),
});

export type SavedView = z.infer<typeof savedViewSchema>;
