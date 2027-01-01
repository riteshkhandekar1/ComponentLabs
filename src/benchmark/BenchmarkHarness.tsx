import { useDeferredValue, useMemo, useState } from 'react';
import type { ColumnDef, SortingState, VisibilityState } from '@tanstack/react-table';
import { DataTable } from '../components/DataTable/DataTable';
import { generateUsers } from '../lib/generateData';
import type { UserRecord } from '../types/datasets';

interface BenchmarkResult {
  mode: 'virtual' | 'baseline';
  rows: number;
  initializedAtMs: number;
}

function BaselineTable({ rows, ascending }: { rows: UserRecord[]; ascending: boolean }) {
  const displayed = useMemo(
    () => (ascending ? [...rows].sort((left, right) => left.name.localeCompare(right.name)) : rows),
    [rows, ascending],
  );
  return (
    <div className="table-scroll baseline-table">
      <table className="data-table" style={{ width: 1000 }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody className="baseline-body">
          {displayed.map((row) => (
            <tr key={row.id}>
              <td>{row.id}</td>
              <td>{row.name}</td>
              <td>{row.email}</td>
              <td>{row.role}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function BenchmarkHarness() {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode') === 'baseline' ? 'baseline' : 'virtual';
  const rows = Math.max(100, Math.min(50_000, Number(params.get('rows')) || 5_000));
  const [initializationStarted] = useState(() => performance.now());
  const [data] = useState(() => generateUsers(rows));
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [visibility, setVisibility] = useState<VisibilityState>({});
  const [baselineAscending, setBaselineAscending] = useState(false);
  const filtered = useMemo(
    () =>
      deferredQuery
        ? data.filter((row) =>
            `${row.id} ${row.name} ${row.email}`
              .toLocaleLowerCase()
              .includes(deferredQuery.toLocaleLowerCase()),
          )
        : data,
    [data, deferredQuery],
  );
  const columns: ColumnDef<UserRecord, unknown>[] = [
    { accessorKey: 'id', header: 'ID', size: 150 },
    { accessorKey: 'name', header: 'Name', size: 220 },
    { accessorKey: 'email', header: 'Email', size: 320 },
    { accessorKey: 'role', header: 'Role', size: 130 },
  ];

  const result: BenchmarkResult = {
    mode,
    rows,
    initializedAtMs: performance.now() - initializationStarted,
  };

  return (
    <main className="benchmark-harness" data-benchmark-ready={Boolean(result)}>
      <h1>{mode === 'virtual' ? 'Virtualized' : 'Non-virtualized'} benchmark</h1>
      <label>
        Filter records
        <input
          aria-label="Benchmark filter"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      {mode === 'baseline' && (
        <button
          type="button"
          data-sort-baseline
          onClick={() => setBaselineAscending((value) => !value)}
        >
          Sort name
        </button>
      )}
      <output data-benchmark-result>{JSON.stringify(result)}</output>
      {mode === 'virtual' ? (
        <DataTable<UserRecord>
          data={filtered}
          columns={columns}
          getRowId={(row) => row.id}
          sorting={sorting}
          onSortingChange={setSorting}
          columnVisibility={visibility}
          onColumnVisibilityChange={setVisibility}
          pageSize={rows}
          onPageSizeChange={() => undefined}
          density="compact"
          selectedIds={new Set()}
          onSelectedIdsChange={() => undefined}
        />
      ) : (
        <BaselineTable rows={filtered} ascending={baselineAscending} />
      )}
    </main>
  );
}
