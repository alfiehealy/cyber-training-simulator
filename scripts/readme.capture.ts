import { test } from '@playwright/test';
import { join, openAt } from '../tests/e2e/fixtures';
import { examineTheSign, freezeTime, openRecord, settle } from './screens';

const save = (name: string) => ({ path: `docs/screenshots/${name}.png` });

test.beforeEach(({ page }) => freezeTime(page));

test('examine', async ({ page }) => {
  await examineTheSign(page);
  await page.screenshot(save('examine'));
});

test('debrief', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await openRecord(page, '/results/demo-payslip-notice-21');
  await page.screenshot(save('debrief'));
});

test('floor plan', async ({ page }) => {
  await join(page);
  await openAt(page, 'contractor-at-the-door', 'door');
  await page.getByRole('button', { name: 'He has no visitor badge' }).click();
  await page.mouse.move(0, 0);
  await settle(page);
  await page.screenshot(save('floor-plan'));
});

for (const [name, route] of [
  ['home', '/'],
  ['progress', '/progress'],
] as const) {
  test(name, async ({ page }) => {
    await openRecord(page, route);
    await page.screenshot(save(name));
  });
}

test.describe('dark', () => {
  test.use({ colorScheme: 'dark' });

  test('inbox', async ({ page }) => {
    await join(page);
    await page.goto('/#/exercises/monday-inbox/play');
    await page.getByRole('navigation', { name: 'Messages' }).getByRole('button').nth(1).click();
    await page.mouse.move(0, 0);
    await settle(page);
    await page.screenshot(save('inbox-dark'));
  });
});
