import { useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { SortingState, VisibilityState } from '@tanstack/react-table';
import { DataTable } from '../components/DataTable/DataTable';
import { EditableCell } from '../components/EditableCell';
import { generateUsers } from '../lib/generateData';
import type { UserRecord } from '../types/datasets';

function TableStory({
  data = generateUsers(250),
  ...props
}: Partial<ComponentProps<typeof DataTable<UserRecord>>>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [visibility, setVisibility] = useState<VisibilityState>({});
  const [selected, setSelected] = useState(new Set<string>());

  return (
    <div style={{ padding: 24, height: '100vh', background: 'var(--bg)' }}>
      <DataTable<UserRecord>
        data={data}
        getRowId={(row) => row.id}
        columns={[
          { accessorKey: 'id', header: 'ID', size: 140 },
          {
            accessorKey: 'name',
            header: 'Name',
            size: 220,
            cell: ({ getValue }) => (
              <EditableCell
                label="name"
                value={getValue<string>()}
                validate={() => null}
                onCommit={() => undefined}
              />
            ),
          },
          { accessorKey: 'email', header: 'Email', size: 300 },
          { accessorKey: 'role', header: 'Role', size: 120 },
          { accessorKey: 'status', header: 'Status', size: 120 },
          { accessorKey: 'createdAt', header: 'Created', size: 140 },
        ]}
        sorting={sorting}
        onSortingChange={setSorting}
        columnVisibility={visibility}
        onColumnVisibilityChange={setVisibility}
        pageSize={500}
        onPageSizeChange={() => undefined}
        density="comfortable"
        selectedIds={selected}
        onSelectedIdsChange={setSelected}
        {...props}
      />
    </div>
  );
}

const meta = {
  title: 'Components/DataTable',
  component: TableStory,
  parameters: {
    docs: {
      description: {
        component:
          'A generic, accessible table with controlled sorting, visibility, selection, pagination, resizing, and virtualized rows. The row key must be stable across sorting, filtering, and edits.',
      },
    },
  },
} satisfies Meta<typeof TableStory>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const LargeDataset: Story = { args: { data: generateUsers(50_000) } };
export const EmptyState: Story = { args: { data: [] } };
export const LoadingState: Story = { args: { loading: true } };
export const ErrorState: Story = { args: { error: 'The imported dataset was rejected.' } };
export const SelectedRows: Story = {
  args: {
    selectedIds: new Set(
      Array.from({ length: 3 }, (_, index) => `usr_${String(index + 1).padStart(6, '0')}`),
    ),
  },
};
export const NarrowViewport: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
export const DarkTheme: Story = {
  parameters: { backgrounds: { default: 'dark' } },
};
