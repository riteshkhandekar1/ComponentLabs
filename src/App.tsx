import { useCallback, useEffect, useState } from 'react';
import { Dialog } from './components/dialogs/Dialog';
import { DatasetExplorer } from './features/datasets/DatasetExplorer';
import { inventoryColumns, userColumns } from './features/datasets/columns';
import { inventoryFields, userFields } from './features/datasets/config';
import { parseInventoryCsv, parseUserCsv } from './features/import-export/importData';
import { generateInventory, generateUsers } from './lib/generateData';
import { usePreferences } from './stores/preferences';
import type { DatasetId, InventoryRecord, UserRecord } from './types/datasets';
import './App.css';

function Logo() {
  return (
    <div className="logo-mark" aria-label="ComponentLab">
      <span className="logo-glyph" aria-hidden="true">
        C
      </span>
      <span>ComponentLab</span>
    </div>
  );
}

export default function App() {
  const [users, setUsers] = useState(() => generateUsers());
  const [inventory, setInventory] = useState(() => generateInventory());
  const [showPreferences, setShowPreferences] = useState(false);
  const theme = usePreferences((state) => state.theme);
  const toggleTheme = usePreferences((state) => state.toggleTheme);
  const dataset = usePreferences((state) => state.dataset);
  const setDataset = usePreferences((state) => state.setDataset);
  const density = usePreferences((state) => state.density);
  const setDensity = usePreferences((state) => state.setDensity);
  const savedViews = usePreferences((state) => state.savedViews);
  const deleteView = usePreferences((state) => state.deleteView);
  const renameView = usePreferences((state) => state.renameView);
  const addView = usePreferences((state) => state.addView);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLocaleLowerCase() === 'k') {
        event.preventDefault();
        document.querySelector<HTMLInputElement>('.table-search input')?.focus();
      }
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  const getUserId = useCallback((row: UserRecord) => row.id, []);
  const getInventoryId = useCallback((row: InventoryRecord) => row.id, []);

  function switchDataset(next: DatasetId) {
    setDataset(next);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Logo />
        <nav aria-label="Main navigation">
          <span className="nav-label">Workspace</span>
          <button
            className={dataset === 'users' ? 'nav-item active' : 'nav-item'}
            type="button"
            aria-current={dataset === 'users' ? 'page' : undefined}
            onClick={() => switchDataset('users')}
          >
            <span aria-hidden="true">◎</span> User directory
            <span className="nav-meta">50k</span>
          </button>
          <button
            className={dataset === 'inventory' ? 'nav-item active' : 'nav-item'}
            type="button"
            aria-current={dataset === 'inventory' ? 'page' : undefined}
            onClick={() => switchDataset('inventory')}
          >
            <span aria-hidden="true">◇</span> Product inventory
            <span className="nav-meta">50k</span>
          </button>
          <a className="nav-item" href="#methodology">
            <span aria-hidden="true">↗</span> Performance lab
          </a>
        </nav>
        <div className="saved-views">
          <span className="nav-label">Saved views</span>
          {savedViews.length === 0 ? (
            <p>Views you save will appear here.</p>
          ) : (
            savedViews.map((view) => (
              <div className="sidebar-view" key={view.id}>
                <button
                  className="sidebar-view-name"
                  type="button"
                  onClick={() => switchDataset(view.dataset)}
                  title={`Open ${view.name}`}
                >
                  {view.name}
                </button>
                <button
                  className="micro-button"
                  type="button"
                  aria-label={`Rename ${view.name}`}
                  onClick={() => {
                    const name = window.prompt('View name', view.name)?.trim();
                    if (name) renameView(view.id, name);
                  }}
                >
                  ✎
                </button>
                <button
                  className="micro-button"
                  type="button"
                  aria-label={`Duplicate ${view.name}`}
                  onClick={() =>
                    addView({
                      ...view,
                      id: crypto.randomUUID(),
                      name: `${view.name} copy`,
                      createdAt: new Date().toISOString(),
                    })
                  }
                >
                  ⧉
                </button>
                <button
                  className="micro-button"
                  type="button"
                  aria-label={`Delete ${view.name}`}
                  onClick={() => deleteView(view.id)}
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>
        <div className="sidebar-footer">
          <div className="workspace-avatar" aria-hidden="true">
            CL
          </div>
          <div>
            <strong>Portfolio workspace</strong>
            <span>Local session · No backend</span>
          </div>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="breadcrumb">
            <span>ComponentLab</span>
            <span>/</span>
            <strong>{dataset === 'users' ? 'User directory' : 'Product inventory'}</strong>
          </div>
          <div className="topbar-actions">
            <span className="environment-pill">50,000 synthetic records</span>
            <button
              className="icon-button"
              type="button"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              onClick={toggleTheme}
            >
              {theme === 'light' ? '☾' : '☀'}
            </button>
            <button
              className="avatar-button"
              type="button"
              aria-label="Open local user preferences"
              onClick={() => setShowPreferences(true)}
            >
              RK
            </button>
          </div>
        </header>

        <main className="main-content">
          {dataset === 'users' ? (
            <DatasetExplorer<UserRecord>
              dataset="users"
              title="User directory"
              description="Explore account health, permissions, and team membership across a large, deterministic dataset."
              data={users}
              onDataChange={setUsers}
              createColumns={userColumns}
              fields={userFields}
              exportColumns={[
                'id',
                'name',
                'email',
                'role',
                'status',
                'team',
                'active',
                'createdAt',
              ]}
              parseImport={parseUserCsv}
              getRowId={getUserId}
            />
          ) : (
            <DatasetExplorer<InventoryRecord>
              dataset="inventory"
              title="Product inventory"
              description="Analyze product availability, pricing, and stock without losing table context."
              data={inventory}
              onDataChange={setInventory}
              createColumns={inventoryColumns}
              fields={inventoryFields}
              exportColumns={[
                'id',
                'sku',
                'name',
                'category',
                'price',
                'stock',
                'available',
                'updatedAt',
              ]}
              parseImport={parseInventoryCsv}
              getRowId={getInventoryId}
            />
          )}

          <section className="engineering-note" id="methodology">
            <div>
              <span className="eyebrow">Performance architecture</span>
              <h2>Large data, small render surface.</h2>
            </div>
            <p>
              TanStack Table computes stable table state while TanStack Virtual mounts only the
              viewport. Run the reproducible benchmark to measure this build on your own hardware.
              Edits remain in memory for this session and are never presented as remotely saved.
            </p>
          </section>
        </main>
      </div>
      <Dialog
        title="Local preferences"
        description="These choices are stored in this browser. Dataset edits are not persisted."
        open={showPreferences}
        onClose={() => setShowPreferences(false)}
      >
        <div className="preference-form">
          <div>
            <strong>Appearance</strong>
            <span>Choose a readable theme for this environment.</span>
          </div>
          <button className="button secondary" type="button" onClick={toggleTheme}>
            Switch to {theme === 'light' ? 'dark' : 'light'} theme
          </button>
          <label>
            <span>
              <strong>Row density</strong>
              <small>Controls how many records fit in the viewport.</small>
            </span>
            <select
              value={density}
              onChange={(event) => setDensity(event.target.value as 'compact' | 'comfortable')}
            >
              <option value="comfortable">Comfortable</option>
              <option value="compact">Compact</option>
            </select>
          </label>
        </div>
      </Dialog>
    </div>
  );
}
