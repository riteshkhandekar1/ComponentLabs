import { test } from '@playwright/test';
import { readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

interface ModeMeasurement {
  mode: string;
  rows: number;
  initializationMs: number;
  mountedRows: number;
  filterLatencyMs: number;
  sortLatencyMs: number;
  longTasks: number;
}

test('measure virtualized and baseline table modes', async ({ page, browserName }, testInfo) => {
  const sizes = [5_000];
  const measurements: ModeMeasurement[] = [];

  for (const mode of ['virtual', 'baseline']) {
    for (const rows of sizes) {
      await page.addInitScript(() => {
        const observer = new PerformanceObserver((list) => {
          const target = window as Window & { __longTasks?: number };
          target.__longTasks = (target.__longTasks ?? 0) + list.getEntries().length;
        });
        observer.observe({ type: 'longtask', buffered: true });
      });
      await page.goto(`/?benchmark&mode=${mode}&rows=${rows}`);
      await page.locator('[data-benchmark-ready="true"]').waitFor();
      const initializationMs = await page
        .locator('[data-benchmark-result]')
        .evaluate((element) => JSON.parse(element.textContent ?? '{}').initializedAtMs);
      const mountedRows = await page.locator('tbody tr').count();

      const filterStart = performance.now();
      await page.getByLabel('Benchmark filter').fill('usr_000001');
      await page
        .getByText('1-1')
        .waitFor({ state: 'detached', timeout: 100 })
        .catch(() => undefined);
      await page.waitForTimeout(100);
      const filterLatencyMs = performance.now() - filterStart;

      const sortStart = performance.now();
      if (mode === 'virtual') {
        await page.getByRole('button', { name: /Name/ }).click();
      } else {
        await page.locator('[data-sort-baseline]').click();
      }
      await page.waitForTimeout(100);
      const sortLatencyMs = performance.now() - sortStart;
      const longTasks = await page.evaluate(
        () => (window as Window & { __longTasks?: number }).__longTasks ?? 0,
      );

      measurements.push({
        mode,
        rows,
        initializationMs,
        mountedRows,
        filterLatencyMs,
        sortLatencyMs,
        longTasks,
      });
    }
  }

  const distFiles = readdirSync('dist/assets').map(
    (name) => statSync(join('dist/assets', name)).size,
  );
  const report = {
    recordedAt: new Date().toISOString(),
    browser: `${browserName} ${testInfo.project.name}`,
    measurements,
    productionBundleBytes: distFiles.reduce((sum, size) => sum + size, 0),
    caveats:
      'A 5,000-row baseline keeps the run practical; virtual mode in the application supports 50,000 rows. Timings include browser automation waits.',
  };
  mkdirSync('benchmark-results', { recursive: true });
  writeFileSync('benchmark-results/latest.json', `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report, null, 2));
});
