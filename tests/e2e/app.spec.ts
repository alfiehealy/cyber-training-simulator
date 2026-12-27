import { readFile } from 'node:fs/promises';
import { expect, join, openDemo, test } from './fixtures';

test('progress can be backed up, reset and restored', async ({ page }) => {
  await openDemo(page);
  await page.goto('/#/settings');

  const saving = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save a backup' }).click();
  const backup = await (await saving).path();

  const reset = page.getByRole('button', { name: 'Reset progress' });
  await reset.click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(reset).toBeFocused();
  await reset.click();
  await page.getByRole('button', { name: 'Delete my results' }).click();
  await expect(page.getByText('Your progress has been reset.')).toBeVisible();
  await expect(reset).toBeFocused();
  await page.goto('/#/progress');
  await expect(page.getByText('Nothing to show yet')).toBeVisible();

  await page.goto('/#/settings');
  await page.getByLabel('Backup file').setInputFiles(backup);
  await expect(page.getByText('The backup contains 8 completed attempts')).toBeVisible();
  await page.getByRole('button', { name: 'Replace my progress' }).click();
  await page.goto('/#/progress');
  await expect(page.getByText('8 completed attempts')).toBeVisible();
});

test('a file that is not a backup changes nothing', async ({ page }) => {
  await join(page, 'Sam');
  await page.goto('/#/settings');
  await page.getByLabel('Backup file').setInputFiles({
    name: 'holiday.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"version":1,"attempts":"none"}'),
  });
  await expect(page.getByText('“holiday.json” is not a backup made by this site')).toBeVisible();
  await page.goto('/#/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Sam');
});

test('the training record downloads as a spreadsheet', async ({ page }) => {
  await openDemo(page);
  await page.goto('/#/progress');
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download CSV' }).click();
  const file = await downloading;
  expect(file.suggestedFilename()).toMatch(/^sample-training-record-\d{4}-\d{2}-\d{2}\.csv$/);
  const lines = (await readFile(await file.path(), 'utf8')).split('\r\n');
  expect(lines).toHaveLength(9);
});

test('damaged storage is set aside and explained', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('second-look:training', '{"version":'));
  await page.goto('/');
  await expect(page.getByText('Your saved progress could not be read')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('second-look:training:unreadable'))).toBe(
    '{"version":',
  );
});

test('display settings are applied and remembered', async ({ page }) => {
  await join(page);
  await page.goto('/#/settings');
  await page.getByRole('radio', { name: 'Dark' }).check();
  await page.getByRole('radio', { name: 'Larger' }).check();
  await page.reload();
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(root).toHaveCSS('font-size', '20px');
});

test('filters narrow the list and are kept in the address', async ({ page }) => {
  await openDemo(page);
  await page.goto('/#/exercises');
  await page.getByLabel('Status').selectOption('In progress');
  await expect(page).toHaveURL(/status=started/);
  await expect(
    page.getByRole('listitem').getByRole('link', { name: 'A favour for Helen' }),
  ).toBeVisible();
  await page.getByLabel('Topic').selectOption('Premises and travel');
  await expect(page.getByText('No exercises match those filters')).toBeVisible();
  await page.getByRole('button', { name: 'Show all exercises' }).click();
  await expect(page.getByLabel('Status')).toHaveValue('');
});

test('unknown addresses offer a way back', async ({ page }) => {
  await join(page);
  await page.goto('/#/results/not-a-result');
  await expect(page.getByText('There is nothing at this address')).toBeVisible();
  await page.getByRole('link', { name: 'See all exercises' }).click();
  await expect(page.getByRole('heading', { name: 'Exercises' })).toBeVisible();
});

test('moving between pages puts focus on the new content', async ({ page }) => {
  await join(page);
  await page.getByRole('link', { name: 'Guidance' }).click();
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page).toHaveTitle(/Guidance/);

  await page.reload();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
});
