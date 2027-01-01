import { expect, test } from '@playwright/test';

test('explores, filters, edits, saves, imports, exports, and switches theme', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'User directory' })).toBeVisible();
  await expect(page.getByText('50,000 records loaded')).toBeVisible();

  await page.getByRole('searchbox', { name: 'Search all fields' }).fill('avery.chen.1@example.com');
  await expect(page.getByText('1 matching filters')).toBeVisible();

  await page.getByRole('button', { name: /Filters/ }).click();
  await page.getByLabel('Filter field').selectOption('role');
  await page.getByLabel('Filter operator').selectOption('equals');
  await page.getByLabel('Filter value').selectOption('Admin');
  await page.getByRole('button', { name: 'Add filter' }).click();
  await expect(page.getByText('1 matching filters')).toBeVisible();
  await page.getByLabel('Filter field').selectOption('status');
  await page.getByLabel('Filter operator').selectOption('equals');
  await page.getByLabel('Filter value').selectOption('Active');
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
