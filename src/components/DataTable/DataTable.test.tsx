import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import type { SortingState } from '@tanstack/react-table';
import { describe, expect, it } from 'vitest';
import { DataTable } from './DataTable';

interface ExampleRow {
  id: string;
  name: string;
}

function TableFixture({ rows = [{ id: 'one', name: 'Avery' }] }: { rows?: ExampleRow[] }) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [visibility, setVisibility] = useState({});
  const [selected, setSelected] = useState(new Set<string>());
  return (
    <DataTable<ExampleRow>
      data={rows}
      columns={[
        { accessorKey: 'id', header: 'ID' },
        { accessorKey: 'name', header: 'Name' },
      ]}
      getRowId={(row) => row.id}
      sorting={sorting}
      onSortingChange={setSorting}
      columnVisibility={visibility}
      onColumnVisibilityChange={setVisibility}
      pageSize={100}
      onPageSizeChange={() => undefined}
      density="comfortable"
      selectedIds={selected}
      onSelectedIdsChange={setSelected}
    />
  );
}

describe('DataTable', () => {
  it('sorts through an accessible header and keeps row identity for selection', () => {
    render(
      <TableFixture
        rows={[
          { id: 'one', name: 'Zara' },
          { id: 'two', name: 'Avery' },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Name/ }));
    expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );

    const selectAll = screen.getByRole('checkbox', { name: 'Select all rows on this page' });
    fireEvent.click(selectAll);
    expect(selectAll).toBeChecked();
  });

  it('renders the recovery copy for an empty result', () => {
    render(<TableFixture rows={[]} />);
    expect(screen.getByText('No records found')).toBeInTheDocument();
    expect(screen.getByText(/Try removing a filter/)).toBeInTheDocument();
  });
});
