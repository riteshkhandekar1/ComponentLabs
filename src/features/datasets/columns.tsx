import type { ColumnDef } from '@tanstack/react-table';
import { EditableCell } from '../../components/EditableCell';
import type { InventoryRecord, UserRecord } from '../../types/datasets';

export type UpdateRecord<TData extends object> = <TKey extends keyof TData>(
  rowId: string,
  field: TKey,
  value: TData[TKey],
) => void;

function badge(value: string) {
  return <span className={`badge badge-${value.toLocaleLowerCase()}`}>{value}</span>;
}

export function userColumns(update: UpdateRecord<UserRecord>): ColumnDef<UserRecord, unknown>[] {
  return [
    {
      accessorKey: 'id',
      header: 'ID',
      size: 128,
      cell: ({ getValue }) => <code>{getValue<string>()}</code>,
    },
    {
      accessorKey: 'name',
      header: 'Name',
      size: 190,
      cell: ({ row, getValue }) => (
        <EditableCell
          value={getValue<string>()}
          label="name"
          validate={(value) => (value.trim().length < 2 ? 'Use at least 2 characters.' : null)}
          onCommit={(value) => update(row.id, 'name', value.trim())}
        />
      ),
    },
    { accessorKey: 'email', header: 'Email', size: 290 },
    {
      accessorKey: 'role',
      header: 'Role',
      size: 110,
      cell: ({ getValue }) => badge(getValue<string>()),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      size: 120,
      cell: ({ getValue }) => badge(getValue<string>()),
    },
    { accessorKey: 'team', header: 'Team', size: 130 },
    {
      accessorKey: 'active',
      header: 'Active',
      size: 90,
      cell: ({ getValue }) => (getValue<boolean>() ? 'Yes' : 'No'),
    },
    { accessorKey: 'createdAt', header: 'Created', size: 130 },
  ];
}

export function inventoryColumns(
  update: UpdateRecord<InventoryRecord>,
): ColumnDef<InventoryRecord, unknown>[] {
  return [
    {
      accessorKey: 'sku',
      header: 'SKU',
      size: 160,
      cell: ({ getValue }) => <code>{getValue<string>()}</code>,
    },
    {
      accessorKey: 'name',
      header: 'Product',
      size: 260,
      cell: ({ row, getValue }) => (
        <EditableCell
          value={getValue<string>()}
          label="product name"
          validate={(value) => (value.trim().length < 2 ? 'Use at least 2 characters.' : null)}
          onCommit={(value) => update(row.id, 'name', value.trim())}
        />
      ),
    },
    { accessorKey: 'category', header: 'Category', size: 140 },
    {
      accessorKey: 'price',
      header: 'Price',
      size: 125,
      cell: ({ row, getValue }) => (
        <EditableCell
          value={getValue<number>()}
          label="price"
          inputType="number"
          formatValue={(value) => value.toFixed(2)}
          parseValue={Number}
          validate={(value) =>
            !Number.isFinite(value) || value < 0 ? 'Enter a positive price.' : null
          }
          onCommit={(value) => update(row.id, 'price', value)}
        />
      ),
    },
    {
      accessorKey: 'stock',
      header: 'Stock',
      size: 105,
      cell: ({ row, getValue }) => (
        <EditableCell
          value={getValue<number>()}
          label="stock"
          inputType="number"
          parseValue={Number}
          validate={(value) =>
            !Number.isInteger(value) || value < 0 ? 'Enter a whole number of zero or more.' : null
          }
          onCommit={(value) => update(row.id, 'stock', value)}
        />
      ),
    },
    {
      accessorKey: 'available',
      header: 'Available',
      size: 105,
      cell: ({ getValue }) => (getValue<boolean>() ? badge('Available') : badge('Unavailable')),
    },
    { accessorKey: 'updatedAt', header: 'Updated', size: 130 },
    { accessorKey: 'id', header: 'ID', size: 128 },
  ];
}
