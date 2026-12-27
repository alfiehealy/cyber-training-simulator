import type { Page } from '@playwright/test';
import { expect, join, openDemo } from '../tests/e2e/fixtures';

/** A Tuesday morning, so that greetings and dates come out the same on every run. */
export async function freezeTime(page: Page) {
  await page.clock.setFixedTime(new Date('2026-03-24T09:10:00Z'));
}

export async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
}

export async function openRecord(page: Page, route: string) {
  await openDemo(page);
  await page.goto(`/#${route}`);
  await expect(page.locator('h1')).toBeVisible();
  await settle(page);
}

/** The first screen of the car park exercise, part way through being examined. */
export async function examineTheSign(page: Page) {
  await join(page);
  await page.goto('/#/exercises/car-park-code/play');
  await page.getByRole('button', { name: /glossy sticker/ }).click();
  await page.getByRole('button', { name: /QUICK PAY/ }).click();
  await settle(page);
}
