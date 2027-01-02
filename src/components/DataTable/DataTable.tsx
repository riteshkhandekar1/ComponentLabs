import { useRef, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnResizeMode,
  type Header,
  type OnChangeFn,
  type SortingState,
  type VisibilityState,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import type { Density } from '../../stores/preferences';
import { Icon } from '../Icon';
import { Select } from '../Select';

export interface DataTableProps<TData extends object> {
  data: TData[];
  columns: ColumnDef<TData, unknown>[];
  getRowId: (row: TData) => string;
  sorting: SortingState;
  onSortingChange: OnChangeFn<SortingState>;
  columnVisibility: VisibilityState;
  onColumnVisibilityChange: OnChangeFn<VisibilityState>;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  density: Density;
  selectedIds: Set<string>;
  onSelectedIdsChange: (ids: Set<string>) => void;
  onInspectRow?: (row: TData) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  loading?: boolean;
  error?: string | null;
}

export function DataTable<TData extends object>({
  data,
  columns,
  getRowId,
  sorting,
  onSortingChange,
  columnVisibility,
  onColumnVisibilityChange,
  pageSize,
  onPageSizeChange,
  density,
  selectedIds,
  onSelectedIdsChange,
  onInspectRow,
  emptyTitle = 'No records found',
  emptyDescription = 'Try removing a filter or changing your search.',
  loading = false,
  error = null,
}: DataTableProps<TData>) {
  const [columnResizeMode] = useState<ColumnResizeMode>('onEnd');
  const scrollRef = useRef<HTMLDivElement>(null);
  // TanStack's instance methods are stable table APIs, not React compiler memo candidates.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    state: { sorting, columnVisibility },
    onSortingChange,
    onColumnVisibilityChange,
    getRowId,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    columnResizeMode,
    enableSortingRemoval: true,
    initialState: { pagination: { pageIndex: 0, pageSize } },
  });

  const visibleRows = table.getRowModel().rows;
  const rowHeight = density === 'compact' ? 40 : 52;
  const tableWidth = table
    .getVisibleLeafColumns()
    .reduce((width, column) => width + column.getSize(), 0);
  const fullTableWidth = tableWidth + 44 + (onInspectRow ? 62 : 0);
  const virtualizer = useVirtualizer({
    count: visibleRows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => rowHeight,
    overscan: 8,
    initialRect: { width: fullTableWidth, height: 520 },
  });
  const selectedCountOnPage = visibleRows.filter((row) => selectedIds.has(row.id)).length;
  const allPageSelected = visibleRows.length > 0 && selectedCountOnPage === visibleRows.length;
  const somePageSelected = selectedCountOnPage > 0 && !allPageSelected;

  function toggleAllOnPage(checked: boolean) {
    const next = new Set(selectedIds);
    visibleRows.forEach((row) => (checked ? next.add(row.id) : next.delete(row.id)));
    onSelectedIdsChange(next);
  }

  function toggleRow(id: string, checked: boolean) {
    const next = new Set(selectedIds);
    if (checked) next.add(id);
    else next.delete(id);
    onSelectedIdsChange(next);
  }

  if (error) {
    return (
      <div className="table-state error-state" role="alert">
        <strong>We could not load this dataset.</strong>
        <span>{error}</span>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="table-state" aria-busy="true" aria-live="polite">
        <span className="spinner" aria-hidden="true" />
        Preparing records…
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="table-state">
        <strong>{emptyTitle}</strong>
        <span>{emptyDescription}</span>
      </div>
    );
  }

  return (
    <div className="table-shell">
      <div className="table-scroll" ref={scrollRef} tabIndex={0} aria-label="Dataset rows">
        <table className="data-table" style={{ width: Math.max(fullTableWidth, 920) }}>
          <thead>
            <tr>
              <th className="selection-column">
                <input
                  type="checkbox"
                  aria-label="Select all rows on this page"
                  checked={allPageSelected}
                  ref={(input) => {
                    if (input) input.indeterminate = somePageSelected;
                  }}
                  onChange={(event) => toggleAllOnPage(event.target.checked)}
                />
              </th>
              {table.getHeaderGroups()[0]?.headers.map((headerItem) => (
                <HeaderCell key={headerItem.id} header={headerItem} />
              ))}
              {onInspectRow && <th className="action-column">Actions</th>}
            </tr>
          </thead>
          <tbody style={{ height: virtualizer.getTotalSize() }}>
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const row = visibleRows[virtualRow.index];
              return (
                <tr
                  className={selectedIds.has(row.id) ? 'selected-row' : undefined}
                  key={row.id}
                  style={{
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  <td className="selection-column">
                    <input
                      type="checkbox"
                      aria-label={`Select row ${virtualRow.index + 1}`}
                      checked={selectedIds.has(row.id)}
                      onChange={(event) => toggleRow(row.id, event.target.checked)}
                    />
                  </td>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} style={{ width: cell.column.getSize() }}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                  {onInspectRow && (
                    <td className="action-column">
                      <button
                        className="icon-button row-action"
                        type="button"
                        aria-label={`Inspect ${row.id}`}
                        onClick={() => onInspectRow(row.original)}
                      >
                        <Icon name="external" />
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="pagination" aria-label="Table pagination">
        <span>
          Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1}
        </span>
        <label>
          Rows
          <Select
            ariaLabel="Rows per page"
            value={String(pageSize)}
            options={[100, 250, 500, 1000].map((size) => ({
              value: String(size),
              label: String(size),
            }))}
            onChange={(nextValue) => {
              const size = Number(nextValue);
              table.setPageSize(size);
              onPageSizeChange(size);
            }}
          />
        </label>
        <button
          className="button secondary compact-button"
          type="button"
          disabled={!table.getCanPreviousPage()}
          onClick={() => table.previousPage()}
        >
          Previous
        </button>
        <button
          className="button secondary compact-button"
          type="button"
          disabled={!table.getCanNextPage()}
          onClick={() => table.nextPage()}
        >
          Next
        </button>
        <span className="mounted-rows" title="Rows currently mounted in the DOM">
          {virtualizer.getVirtualItems().length} DOM rows
        </span>
      </div>
    </div>
  );
}

interface HeaderCellProps<TData extends object> {
  header: Header<TData, unknown>;
}

function HeaderCell<TData extends object>({ header }: HeaderCellProps<TData>) {
  const { column } = header;
  const columnLabel = column.id;
  const sorted = column.getIsSorted();
  const sortable = column.getCanSort();

  return (
    <th
      className="sortable-header"
      scope="col"
      aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none'}
      style={{ width: column.getSize() }}
    >
      <button
        type="button"
        disabled={!sortable}
        className="sort-button"
        onClick={column.getToggleSortingHandler()}
      >
        {typeof column.columnDef.header === 'string' ? column.columnDef.header : columnLabel}
        {sorted === 'asc' ? ' ↑' : sorted === 'desc' ? ' ↓' : sortable ? ' ↕' : ''}
      </button>
      <button
        className="column-resizer"
        type="button"
        aria-label={`Resize ${columnLabel} column`}
        onMouseDown={header.getResizeHandler()}
        onTouchStart={header.getResizeHandler()}
      />
    </th>
  );
}
