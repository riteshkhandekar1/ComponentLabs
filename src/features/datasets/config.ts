import type { FilterField } from '../../types/filters';
import type { InventoryRecord, UserRecord } from '../../types/datasets';

export const userFields: FilterField<UserRecord>[] = [
  { key: 'id', label: 'ID', type: 'text', operators: ['contains', 'equals', 'startsWith'] },
  { key: 'name', label: 'Name', type: 'text', operators: ['contains', 'equals', 'startsWith'] },
  { key: 'email', label: 'Email', type: 'text', operators: ['contains', 'equals', 'startsWith'] },
  {
    key: 'role',
    label: 'Role',
    type: 'select',
    options: ['Admin', 'Editor', 'Viewer'],
    operators: ['equals'],
  },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: ['Active', 'Invited', 'Suspended'],
    operators: ['equals'],
  },
  { key: 'team', label: 'Team', type: 'text', operators: ['contains', 'equals'] },
  {
    key: 'active',
    label: 'Active',
    type: 'boolean',
    options: ['true', 'false'],
    operators: ['equals'],
  },
  {
    key: 'createdAt',
    label: 'Created',
    type: 'date',
    operators: ['between', 'before', 'after', 'equals'],
  },
];

export const inventoryFields: FilterField<InventoryRecord>[] = [
  { key: 'sku', label: 'SKU', type: 'text', operators: ['contains', 'equals', 'startsWith'] },
  { key: 'name', label: 'Product', type: 'text', operators: ['contains', 'equals', 'startsWith'] },
  {
    key: 'category',
    label: 'Category',
    type: 'select',
    options: ['Workspace', 'Audio', 'Lighting', 'Storage', 'Accessories'],
    operators: ['equals'],
  },
  {
    key: 'price',
    label: 'Price',
    type: 'number',
    operators: ['between', 'gt', 'gte', 'lt', 'lte', 'equals'],
  },
  {
    key: 'stock',
    label: 'Stock',
    type: 'number',
    operators: ['between', 'gt', 'gte', 'lt', 'lte', 'equals'],
  },
  {
    key: 'available',
    label: 'Available',
    type: 'boolean',
    options: ['true', 'false'],
    operators: ['equals'],
  },
  { key: 'updatedAt', label: 'Updated', type: 'date', operators: ['between', 'before', 'after'] },
  { key: 'id', label: 'ID', type: 'text', operators: ['contains', 'equals'] },
];
