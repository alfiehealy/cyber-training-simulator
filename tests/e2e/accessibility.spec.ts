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
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Fairly sure' })).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page.getByRole('heading', { name: 'What happened' })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 2, name: '09:04' })).toBeVisible();
});

test('the result of a decision is announced where the learner is', async ({ page }) => {
  await join(page);
  await page.goto('/#/exercises/car-park-code/play');
  await choose(page, /Use the Parkway app/);
  await expect(page.getByRole('radio')).toHaveCount(0);
});
