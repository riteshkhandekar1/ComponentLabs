import { useCallback, useDeferredValue, useMemo, useRef, useState, type ChangeEvent } from 'react';
import type { ColumnDef, SortingState, VisibilityState } from '@tanstack/react-table';
import { DataTable } from '../../components/DataTable/DataTable';
import { FilterBuilder } from '../../components/FilterBuilder';
import { Dialog } from '../../components/dialogs/Dialog';
import { Icon } from '../../components/Icon';
import { Select } from '../../components/Select';
import { CsvError, serializeCsv } from '../../lib/csv';
import { applyFilters } from '../../lib/filters';
import { usePreferences } from '../../stores/preferences';
import type { SavedView } from '../../schemas/data';
import type { DatasetId } from '../../types/datasets';
import type { FilterCondition, FilterField } from '../../types/filters';
import type { UpdateRecord } from './columns';

interface EditHistory<TData> {
  id: string;
  field: keyof TData;
  previous: TData[keyof TData];
  next: TData[keyof TData];
}

interface DatasetExplorerProps<TData extends object> {
  dataset: DatasetId;
  title: string;
  description: string;
  data: TData[];
  onDataChange: (updater: (records: TData[]) => TData[]) => void;
  createColumns: (update: UpdateRecord<TData>) => ColumnDef<TData, unknown>[];
  fields: FilterField<TData>[];
  exportColumns: (keyof TData)[];
  parseImport: (text: string) => TData[];
  getRowId: (row: TData) => string;
}

export function DatasetExplorer<TData extends object>({
  dataset,
  title,
  description,
  data,
  onDataChange,
  createColumns,
  fields,
  exportColumns,
  parseImport,
  getRowId,
}: DatasetExplorerProps<TData>) {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query.trim().toLocaleLowerCase());
  const [filters, setFilters] = useState<FilterCondition<TData>[]>([]);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [pageSize, setPageSize] = useState(500);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [history, setHistory] = useState<EditHistory<TData>[]>([]);
  const [inspected, setInspected] = useState<TData | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showColumns, setShowColumns] = useState(false);
  const [showSaveView, setShowSaveView] = useState(false);
  const [viewName, setViewName] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const density = usePreferences((state) => state.density);
  const setDensity = usePreferences((state) => state.setDensity);
  const savedViews = usePreferences((state) => state.savedViews);
  const addView = usePreferences((state) => state.addView);

  const filteredData = useMemo(() => {
    const conditionsApplied = applyFilters(data, filters);
    if (!deferredQuery) return conditionsApplied;
    return conditionsApplied.filter((row) =>
      Object.values(row).some((value) =>
        String(value ?? '')
          .toLocaleLowerCase()
          .includes(deferredQuery),
      ),
    );
  }, [data, deferredQuery, filters]);

  const updateRecord = useCallback<UpdateRecord<TData>>(
    (id, field, value) => {
      const row = data.find((item) => getRowId(item) === id);
      if (!row || row[field] === value) return;
      const previous = row[field];
      onDataChange((records) =>
        records.map((record) => (getRowId(record) === id ? { ...record, [field]: value } : record)),
      );
      setHistory((items) => [...items.slice(-19), { id, field, previous, next: value }]);
      setAnnouncement(`Updated ${String(field)}. Undo is available.`);
    },
    [data, getRowId, onDataChange],
  );
  const columns = useMemo(() => createColumns(updateRecord), [createColumns, updateRecord]);

  function undoLastEdit() {
    const edit = history.at(-1);
    if (!edit) return;
    onDataChange((records) =>
      records.map((record) =>
        getRowId(record) === edit.id ? { ...record, [edit.field]: edit.previous } : record,
      ),
    );
    setHistory((items) => items.slice(0, -1));
    setAnnouncement(`Undid edit to ${String(edit.field)}.`);
  }

  function saveView() {
    const name = viewName.trim();
    if (!name) return;
    addView({
      id: crypto.randomUUID(),
      name,
      dataset,
      sorting,
      columnVisibility,
      filters: filters.map((filter) => ({ ...filter, field: String(filter.field) })),
      pageSize,
      createdAt: new Date().toISOString(),
    });
    setViewName('');
    setShowSaveView(false);
    setAnnouncement(`Saved view ${name}.`);
  }

  function restoreView(view: SavedView) {
    if (view.dataset !== dataset) return;
    const validKeys = new Set(fields.map((field) => String(field.key)));
    const restored = view.filters.flatMap((filter) => {
      if (!validKeys.has(filter.field)) return [];
      const field = fields.find((item) => String(item.key) === filter.field);
      if (!field) return [];
      return [{ ...filter, field: field.key }];
    });
    setFilters(restored);
    setSorting(view.sorting);
    setColumnVisibility(view.columnVisibility);
    setPageSize(view.pageSize);
    setSelectedIds(new Set());
    setAnnouncement(`Applied saved view ${view.name}.`);
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setImportError(null);
    try {
      if (file.size > 20 * 1024 * 1024)
        throw new CsvError('Files larger than 20 MB are not supported.');
      const text = await file.text();
      const records = parseImport(text);
      if (records.length > 100_000) throw new CsvError('Import a maximum of 100,000 rows at once.');
      onDataChange(() => records);
      setSelectedIds(new Set());
      setHistory([]);
      setAnnouncement(`Imported ${records.length.toLocaleString()} validated records.`);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'The file could not be imported because of an unknown error.';
      setImportError(message);
      console.error('CSV import failed', error);
    }
  }

  function downloadCsv(mode: 'page' | 'filtered') {
    const records = mode === 'page' ? filteredData.slice(0, pageSize) : filteredData;
    const blob = new Blob([serializeCsv(records, exportColumns)], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `componentlab-${dataset}-${mode}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    setAnnouncement(`Exported ${records.length.toLocaleString()} records.`);
  }

  const allViews = savedViews.filter((view) => view.dataset === dataset);

  return (
    <>
      <section className="content-heading">
        <div>
          <div className="eyebrow">Dataset explorer</div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <div className="heading-actions">
          <button
            className="button secondary"
            type="button"
            onClick={() => fileRef.current?.click()}
          >
            Import CSV
          </button>
          <input
            ref={fileRef}
            className="sr-only"
            type="file"
            accept=".csv,text/csv"
            onChange={importFile}
            tabIndex={-1}
          />
          <div className="button-menu">
            <button
              className="button primary"
              type="button"
              onClick={() => downloadCsv('filtered')}
            >
              Export filtered CSV
            </button>
            <button
              className="menu-caret"
              type="button"
              aria-label="Export current page"
              title="Export current page"
              onClick={() => downloadCsv('page')}
            >
              <Icon name="chevronDown" size={15} />
            </button>
          </div>
        </div>
      </section>

      <section className="explorer-panel" aria-label={`${title} table`}>
        <div className="table-toolbar">
          <label className="table-search">
            <Icon name="search" />
            <span className="sr-only">Search all fields</span>
            <input
              type="search"
              value={query}
              placeholder="Search all fields…"
              onChange={(event) => setQuery(event.target.value)}
            />
            <kbd>⌘ K</kbd>
          </label>
          <div className="toolbar-actions">
            <button
              className={showFilters ? 'button secondary active' : 'button secondary'}
              type="button"
              aria-expanded={showFilters}
              onClick={() => setShowFilters((value) => !value)}
            >
              Filters {filters.length > 0 && <span className="count-pill">{filters.length}</span>}
            </button>
            <button
              className="button secondary"
              type="button"
              aria-expanded={showColumns}
              onClick={() => setShowColumns((value) => !value)}
            >
              Columns
            </button>
            <label className="density-select">
              <span className="sr-only">Row density</span>
              <Select
                ariaLabel="Row density"
                value={density}
                options={[
                  { value: 'comfortable', label: 'Comfortable' },
                  { value: 'compact', label: 'Compact' },
                ]}
                onChange={(value) => setDensity(value as 'compact' | 'comfortable')}
              />
            </label>
            <button
              className="button secondary"
              type="button"
              onClick={() => setShowSaveView(true)}
            >
              Save view
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="filter-panel">
            <FilterBuilder fields={fields} conditions={filters} onChange={setFilters} />
          </div>
        )}

        {filters.length > 0 && (
          <div className="filter-chips" aria-label="Active filters">
            <span className="muted-label">Matching all conditions</span>
            {filters.map((filter) => (
              <button
                className="filter-chip"
                type="button"
                key={filter.id}
                onClick={() => setFilters((items) => items.filter((item) => item.id !== filter.id))}
              >
                {String(filter.field)} {filter.operator} {filter.value}
                {filter.valueTo ? ` – ${filter.valueTo}` : ''} ×
              </button>
            ))}
            <button className="text-button" type="button" onClick={() => setFilters([])}>
              Clear all
            </button>
          </div>
        )}

        {showColumns && (
          <div className="column-panel" aria-label="Column visibility">
            {fields.map((field) => (
              <label key={String(field.key)}>
                <input
                  type="checkbox"
                  checked={columnVisibility[String(field.key)] !== false}
                  onChange={(event) =>
                    setColumnVisibility((current) => ({
                      ...current,
                      [field.key]: event.target.checked,
                    }))
                  }
                />
                {field.label}
              </label>
            ))}
          </div>
        )}

        {importError && (
          <div className="inline-alert error-alert" role="alert">
            <strong>Import failed.</strong> {importError}
            <button className="text-button" type="button" onClick={() => setImportError(null)}>
              Dismiss
            </button>
          </div>
        )}

        <DataTable<TData>
          key={`${dataset}-${pageSize}`}
          data={filteredData}
          columns={columns}
          getRowId={getRowId}
          sorting={sorting}
          onSortingChange={setSorting}
          columnVisibility={columnVisibility}
          onColumnVisibilityChange={setColumnVisibility}
          pageSize={pageSize}
          onPageSizeChange={setPageSize}
          density={density}
          selectedIds={selectedIds}
          onSelectedIdsChange={setSelectedIds}
          onInspectRow={(row) => setInspected(row)}
        />

        <div className="status-bar">
          <span>{data.length.toLocaleString()} records loaded</span>
          <span>{filteredData.length.toLocaleString()} matching filters</span>
          <span>{selectedIds.size.toLocaleString()} selected</span>
          <span>
            {fields.filter((field) => columnVisibility[String(field.key)] !== false).length} visible
            columns
          </span>
          <button
            className="text-button"
            type="button"
            disabled={!history.length}
            onClick={undoLastEdit}
          >
            Undo edit
          </button>
        </div>
      </section>

      <section className="saved-view-strip" aria-label="Saved views for this dataset">
        <span className="muted-label">Saved views</span>
        {allViews.length === 0 ? (
          <span className="muted-label">No saved views yet</span>
        ) : (
          allViews.map((view) => (
            <button
              className="saved-view-chip"
              type="button"
              key={view.id}
              onClick={() => restoreView(view)}
            >
              {view.name}
            </button>
          ))
        )}
      </section>

      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      <Dialog
        title="Save this view"
        description="Keep filters, sorting, and visible columns for this dataset."
        open={showSaveView}
        onClose={() => setShowSaveView(false)}
      >
        <form
          className="dialog-form"
          onSubmit={(event) => {
            event.preventDefault();
            saveView();
          }}
        >
          <label>
            View name
            <input
              autoFocus
              value={viewName}
              maxLength={60}
              onChange={(event) => setViewName(event.target.value)}
            />
          </label>
          <div className="dialog-actions">
            <button
              className="button secondary"
              type="button"
              onClick={() => setShowSaveView(false)}
            >
              Cancel
            </button>
            <button className="button primary" type="submit" disabled={!viewName.trim()}>
              Save view
            </button>
          </div>
        </form>
      </Dialog>

      <Dialog
        title="Record details"
        description="This is a local client-side record; edits are not sent to a server."
        open={Boolean(inspected)}
        onClose={() => setInspected(null)}
      >
        {inspected && (
          <dl className="record-details">
            {Object.entries(inspected).map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{String(value)}</dd>
              </div>
            ))}
          </dl>
        )}
      </Dialog>
    </>
  );
}
