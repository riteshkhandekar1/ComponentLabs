import { expect, test, type Page } from '@playwright/test';

async function choose(page: Page, name: string, option: string) {
  await page.getByRole('combobox', { name, exact: true }).click();
  await page.getByRole('option', { name: option, exact: true }).click();
}

test('explores, filters, edits, saves, imports, exports, and switches theme', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'User directory' })).toBeVisible();
  await expect(page.getByText('50,000 records loaded')).toBeVisible();

  await page.getByRole('searchbox', { name: 'Search all fields' }).fill('avery.chen.1@example.com');
  await expect(page.getByText('1 matching filters')).toBeVisible();

  await page.getByRole('button', { name: /Filters/ }).click();
  await choose(page, 'Filter field', 'Role');
  await choose(page, 'Filter operator', 'equals');
  await choose(page, 'Filter value', 'Admin');
  await page.getByRole('button', { name: 'Add filter' }).click();
  await expect(page.getByText('1 matching filters')).toBeVisible();
  await choose(page, 'Filter field', 'Status');
  await choose(page, 'Filter operator', 'equals');
  await choose(page, 'Filter value', 'Active');
  await page.getByRole('button', { name: 'Add filter' }).click();
  await expect(page.getByText('1 matching filters')).toBeVisible();

  await page.getByRole('button', { name: /Name ↕/ }).click();
  await page.getByRole('checkbox', { name: 'Select row 1' }).check();
  await expect(page.getByText('1 selected')).toBeVisible();
  const editName = page.getByRole('button', { name: /Edit name/ }).first();
  await editName.click();
  const nameInput = page.getByRole('textbox', { name: 'name' });
  await nameInput.fill('Avery Updated');
  await nameInput.press('Enter');
  await expect(page.getByRole('button', { name: /Edit name: Avery Updated/ })).toBeVisible();
  await page.getByRole('button', { name: 'Undo edit' }).click();
  await expect(page.getByRole('button', { name: /Edit name: Avery Chen/ })).toBeVisible();

  await page.getByRole('button', { name: 'Save view' }).click();
  await page.getByLabel('View name').fill('Chen viewers');
  await page.getByRole('button', { name: 'Save view' }).last().click();
  await expect(page.locator('.saved-view-chip').filter({ hasText: 'Chen viewers' })).toBeVisible();
  await page.locator('.saved-view-chip').filter({ hasText: 'Chen viewers' }).click();
  await expect(page.locator('.filter-chip')).toHaveCount(2);

  const csv = [
    'id,name,email,role,status,createdAt,team,active',
    'usr_import,Casey Rivera,casey@example.com,Editor,Active,2026-01-01,Platform,true',
  ].join('\n');
  await page.locator('input[type="file"]').setInputFiles({
    name: 'users.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(csv),
  });
  await expect(page.getByText('1 records loaded')).toBeVisible();

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export filtered CSV' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toContain('componentlab-users-filtered.csv');

  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.keyboard.press('Control+KeyK');
  await expect(page.getByRole('searchbox', { name: 'Search all fields' })).toBeFocused();

  await page.getByRole('button', { name: 'Run local benchmark' }).click();
  await expect(page.locator('.benchmark-metrics strong').nth(1)).toContainText('ms');
});

test('shows actionable validation for malformed imports', async ({ page }) => {
  await page.goto('/');
  await page.locator('input[type="file"]').setInputFiles({
    name: 'invalid.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(
      'id,name,email,role,status,createdAt,team,active\nu1,A,invalid,Admin,Active,2025-01-01,Ops,true',
    ),
  });
  await expect(page.getByRole('alert')).toContainText('Import failed');
  await expect(page.getByRole('alert')).toContainText('name');
});

test('keeps table columns aligned and resets dataset-specific filters', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.waitForSelector('tbody tr');

  const alignment = await page.evaluate(() => {
    const headerCells = [...document.querySelectorAll('thead th')];
    const firstRowCells = [...document.querySelectorAll('tbody tr:first-child td')];
    return headerCells.map((header, index) => {
      const headerRect = header.getBoundingClientRect();
      const rowRect = firstRowCells[index]?.getBoundingClientRect();
      return Math.abs(headerRect.left - (rowRect?.left ?? 0));
    });
  });
  expect(Math.max(...alignment)).toBeLessThanOrEqual(1);

  await page.getByRole('button', { name: /Filters/ }).click();
  await choose(page, 'Filter field', 'Role');
  await choose(page, 'Filter value', 'Admin');
  await page.getByRole('button', { name: 'Add filter' }).click();
  await page.getByRole('button', { name: 'Product inventory' }).click();
  await expect(page.locator('.filter-chip')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Product inventory' })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBe(true);
});
