import { expectNoViolations } from './axe';
import { choose, expect, join, openDemo, test } from './fixtures';

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} appearance`, () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: 'reduce' } });

    test('pages have no detectable accessibility problems', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('h1')).toBeVisible();
      await expectNoViolations(page, 'welcome');
      await openDemo(page);
      for (const route of [
        '/',
        '/exercises',
        '/exercises/payslip-notice',
        '/results/demo-payslip-notice-21',
        '/results/demo-monday-inbox',
        '/progress',
        '/guidance',
        '/settings',
      ]) {
        await page.goto(`/#${route}`);
        await expect(page.locator('h1')).toBeVisible();
        await expectNoViolations(page, route);
      }
    });
  });
}

test('an exercise can be completed with only the keyboard', async ({ page }) => {
  await join(page);
  await page.goto('/#/exercises/payslip-notice/play');
  await page.getByRole('heading', { level: 1 }).waitFor();

  const sender = page.getByRole('button', { name: 'Merrow Hale Payroll' });
  for (let presses = 0; presses < 12; presses++) {
    if (await sender.evaluate((node) => node === document.activeElement)) break;
    await page.keyboard.press('Tab');
  }
  await expect(sender).toBeFocused();
  await expect(sender).toHaveAccessibleDescription('payroll@merrowhale-people.example');
  await page.keyboard.press('Enter');
  await expect(sender).toHaveAttribute('aria-pressed', 'true');

  const report = page.getByRole('radio', { name: /Use the Report button/ });
  await page.getByRole('radio').first().focus();
  for (let presses = 0; presses < 4 && !(await report.isChecked()); presses++) {
    await page.keyboard.press('ArrowDown');
  }
  await expect(report).toBeChecked();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(page.getByRole('radio', { name: 'Not sure' })).toBeChecked();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Fairly sure' })).toBeChecked();
  await page.keyboard.press('Enter');

  await expect(page.getByRole('heading', { name: 'What happened' })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 2, name: '09:04' })).toBeVisible();
});

test('focus moves to whatever replaces the control that was used', async ({ page }) => {
  await join(page);
  await page.getByRole('button', { name: 'See an example with sample data' }).press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.getByRole('button', { name: 'Leave the demonstration' }).press('Enter');
  await expect(page.getByRole('main')).toBeFocused();

  await page.goto('/#/exercises/payslip-notice/play');
  await page.getByRole('button', { name: 'Search the intranet' }).press('Enter');
  await expect(page.getByText('Nothing about a People portal').locator('..')).toBeFocused();
  await choose(page, /Use the Report button/);
  await page.getByRole('button', { name: 'Continue' }).press('Enter');
  await expect(page.getByText('Dele, who manages the operations team').locator('..')).toBeFocused();

  await page.goto('/#/exercises/monday-inbox/play');
  await page.getByRole('button', { name: /^Report as suspicious/ }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Dealt with' }).locator('..')).toBeFocused();
  await page.getByRole('button', { name: 'Change this decision' }).press('Enter');
  await expect(
    page.getByRole('heading', { name: 'What will you do with this one?' }).locator('..'),
  ).toBeFocused();
});
