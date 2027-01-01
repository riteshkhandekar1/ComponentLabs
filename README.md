# ComponentLab

> A production-minded data explorer for large, editable datasets.

ComponentLab is a frontend engineering portfolio project built around a reusable, generic React data table. It explores two deterministic 50,000-record datasets and demonstrates virtualization, validated editing, composable filters, import/export, accessible keyboard behavior, local saved views, and measured performance.

![ComponentLab application](./docs/componentlab.png)

**Live demo:** not deployed; this repository is ready to host as a Vite static build.

## Why this exists

Operational interfaces often become slow and brittle when a convenient 100-row prototype meets production data. ComponentLab separates:

- **headless table state** from presentation,
- **virtualized rendering** from filtering and sorting,
- **domain validation** from UI code,
- **in-memory dataset edits** from persisted UI preferences.

Edits in the explorer are intentionally session-local. The UI never claims they were saved to a remote service.

## Stack

- React, TypeScript, Vite
- TanStack Table v8 and TanStack Virtual
- Zustand for global preferences and validated saved views
- Zod for imported records and restored preferences
- Vitest, React Testing Library, Playwright
- Storybook, ESLint, Prettier
- GitHub Actions

## Architecture

```mermaid
flowchart LR
  UI[Application shell] --> Explorer[DatasetExplorer]
  Explorer --> Table[Generic DataTable]
  Table --> TanStack[TanStack Table derivation]
  Table --> Virtual[TanStack Virtual viewport]
  Explorer --> Filters[AND filter engine]
  Explorer --> CSV[CSV import and export]
  CSV --> Schemas[Zod runtime schemas]
  Explorer --> Store[Zustand preferences]
  Store --> Storage[Local storage]
```

Important implementation decisions:

- Table APIs preserve `TData`; dataset-specific column and validation logic remains outside the generic table.
- Stable domain IDs drive selection, edits, and virtual row keys. Array positions are never used as identity.
- Filters are combined with **AND** semantics. Deferred global search keeps typing responsive on 50k rows.
- TanStack manages sorting, pagination, visibility, and resizing. Zustand only manages theme, density, dataset selection, and saved views.
- A 500-row default page limits sorting and filtering work further; virtualization limits mounted rows inside that page.
- Imported records are schema-checked row by row, and edits stay in memory.
- CSV export prefixes potentially dangerous formula text and supports the filtered result or current page.

## Features

- Two deterministic 50,000-row datasets
- Sorting, search, text/numeric/date/boolean filters, filter chips
- Row selection, select-current-page, column visibility and resizing
- Pagination, sticky headers, compact density, virtual rows
- Validated inline edits with Enter save, Escape cancel, and 20-step undo
- CSV import with field-specific row errors
- Formula-injection-safe CSV export
- Locally persisted theme, density, and saved views
- Create, apply, rename, duplicate, and delete saved views
- Responsive and dark themes

## Run locally

```bash
npm ci
npm run dev
```

Open `http://localhost:5173`.

Quality commands:

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npm run storybook
npx playwright install chromium
npm run test:e2e
npm run benchmark
```

## Accessibility

Native controls, tables, labels, dialogs, focus styles, and status announcements are used before custom ARIA. Edit errors use `role="alert"`, saved state changes are announced, dialogs use the native modal dialog focus model, and reduced motion is respected.

| Action                | Shortcut                        |
| --------------------- | ------------------------------- |
| Focus global search   | `Ctrl/Cmd + K`                  |
| Enter cell edit       | Focus edit button, then `Enter` |
| Commit edit           | `Enter`                         |
| Cancel edit           | `Escape`                        |
| Move through controls | `Tab` / `Shift + Tab`           |
| Close dialog          | `Escape`                        |

Known limitation: the virtualized table exposes mounted rows rather than all 50,000 rows to screen readers at once. Pagination is the explicit complete navigation model.

## Testing strategy

Unit tests cover filter combination and edge cases, quoted CSV parsing, formula protection, schema validation, inline editing, and preference state. Playwright covers a complete user journey plus malformed input handling. Storybook documents normal, large, empty, loading, error, selected, editable, narrow, and dark states.

Actual check results are recorded under [Verification](#verification).

## Performance methodology

Run:

```bash
npx playwright install chromium
npm run benchmark
```

The harness compares a virtualized table with a straightforward table using the same deterministic generator and dataset size. It records:

- application/table initialization reported by the harness,
- filtering and sorting interaction latency (including browser automation scheduling),
- mounted DOM rows,
- observed long tasks,
- production asset bytes.

The baseline defaults to 5,000 rows so the deliberately non-virtualized comparison remains practical. The main application independently supports 50,000 records. Automation waits are included in interaction latency, and development-mode/Vite behavior is not presented as a production number.

Raw measurements are written to ignored `benchmark-results/latest.json` and should be copied into the report with browser and hardware details before making a quantitative claim.

### Verification

No benchmark result is pre-populated or fabricated. Results are updated after the local verification run.

| Check            | Result             | Environment/date |
| ---------------- | ------------------ | ---------------- |
| Formatting       | Passed             | 2027-01-01       |
| ESLint           | Passed             | 2027-01-01       |
| TypeScript       | Passed             | 2027-01-01       |
| Vitest           | 14 tests passed    | 2027-01-01       |
| Production build | Passed             | 2027-01-01       |
| Playwright       | 2 workflows passed | 2027-01-01       |
| Storybook build  | Passed             | 2027-01-01       |

### Benchmark report template

| Field                   | Value                                                                 |
| ----------------------- | --------------------------------------------------------------------- |
| Browser/version         | Google Chrome for Testing 161.0.8219.4                                |
| OS/device/CPU/RAM       | WSL2 Linux, Intel i5-1145G7, 8 CPUs visible, 3.7 GiB RAM visible      |
| Dataset rows            | 5,000 per mode                                                        |
| Virtual initialization  | 38.5 ms                                                               |
| Baseline initialization | 32.4 ms                                                               |
| Virtual mounted rows    | 19                                                                    |
| Baseline mounted rows   | 5,000                                                                 |
| Filter latency          | 296.4 ms virtual / 964.4 ms baseline, including automation waits      |
| Sort latency            | 211.3 ms virtual / 147.0 ms baseline, including automation waits      |
| Long tasks              | 3 virtual / 8 baseline                                                |
| Production assets       | 418,941 raw bytes across `dist/assets`; 124.21 KB gzip for app JS/CSS |
| Command and limitations | `npm run benchmark`; dev harness, single run, 5k baseline             |

This is a single local run, not a universal performance guarantee. Initialization is intentionally not described as faster for virtualization, and this run's sorting latency favors the baseline. The evidence differentiates the mounted DOM, observed filtering/long-task behavior, and the trade-off.

## Known limitations and next steps

- Data and edits are in-memory; refreshing resets them.
- The importer performs parsing after the file read and is capped at 20 MB / 100,000 rows. Worker-based parsing would improve worst-case large-file responsiveness.
- Global search is string-based rather than index-backed.
- Saved views are local to the browser and are not synchronized.
- The non-virtualized reference benchmark uses 5,000 rows to avoid becoming unusably expensive.
- A production backend could add transactional edits, audit history, and server-side queries, but was intentionally excluded.
