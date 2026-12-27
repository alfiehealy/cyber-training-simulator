import type { Browser, Page } from '@playwright/test';
import { devices, expect, test } from '@playwright/test';
import { join, openAt } from '../tests/e2e/fixtures';
import { compose, logo, png } from './compose';
import { examineTheSign, freezeTime, openRecord, settle } from './screens';

const file = (name: string) => `docs/screenshots/${name}.png`;
const simulated = (page: Page) => page.getByRole('region', { name: 'Simulated screen' });

test.beforeEach(({ page }) => freezeTime(page));

/** A capture taken on a phone, which needs a browser context of its own. */
async function onPhone(
  browser: Browser,
  colorScheme: 'light' | 'dark',
  open: (page: Page) => Promise<void>,
) {
  const context = await browser.newContext({
    ...devices['Pixel 7'],
    viewport: { width: 390, height: 800 },
    baseURL: 'http://localhost:4173',
    locale: 'en-GB',
    timezoneId: 'Europe/London',
    reducedMotion: 'reduce',
    colorScheme,
  });
  const page = await context.newPage();
  await freezeTime(page);
  await open(page);
  await settle(page);
  const image = png(await page.screenshot());
  await context.close();
  return image;
}

const debrief = '/results/demo-payslip-notice-21';

async function scrollToTheNotes(page: Page) {
  await page.getByRole('heading', { name: '08:52' }).evaluate((heading) => {
    window.scrollTo(0, heading.getBoundingClientRect().top + window.scrollY - 16);
  });
}

test('banner', async ({ page, browser }) => {
  await page.setViewportSize({ width: 1180, height: 900 });
  await openRecord(page, debrief);
  await scrollToTheNotes(page);
  const desktop = png(await page.screenshot());
  const phone = await onPhone(browser, 'light', async (small) => {
    await examineTheSign(small);
    await simulated(small).evaluate((node) => {
      window.scrollTo(0, node.getBoundingClientRect().top + window.scrollY - 12);
    });
  });
  await compose(page, {
    path: file('banner'),
    size: [1600, 800],
    sharp: true,
    body: `
      <div style="position:absolute;left:84px;top:76px;width:500px">
        <p class="name" style="font-size:30px">${logo(34)}Second Look</p>
        <h1 style="font-size:82px;margin-top:104px">Would you have noticed?</h1>
        <p style="font-size:27px;margin-top:30px">Cyber security training that shows you the actual screen, asks what you would do, then shows you what you missed.</p>
      </div>
      <img src="${desktop}" style="position:absolute;left:760px;top:76px;width:1010px;box-shadow:0 24px 60px rgb(0 0 0 / 35%)" />
      <div class="phone" style="position:absolute;left:640px;top:276px;width:272px"><img src="${phone}" /></div>`,
  });
});

test('button', ({ page }) =>
  compose(page, {
    path: file('try-it'),
    size: [560, 104],
    sharp: true,
    body: `<div style="position:absolute;inset:0;display:grid;place-items:center;background:#ffd83d;color:#10272a;font-size:36px;font-weight:700">Try it in your browser</div>`,
  }));

test.describe('steps', () => {
  test('look', async ({ page }) => {
    await page.setViewportSize({ width: 1100, height: 620 });
    await join(page);
    await page.goto('/#/exercises/payslip-notice/play');
    await page.getByRole('button', { name: 'Confirm my details' }).hover();
    await settle(page);
    const box = (await simulated(page).boundingBox())!;
    const height = box.width * 0.62;
    await page.screenshot({
      path: file('step-look'),
      clip: { ...box, y: box.y + box.height - height, height },
    });
  });

  test('mark', async ({ page }) => {
    await page.setViewportSize({ width: 1100, height: 620 });
    await examineTheSign(page);
    const box = (await simulated(page).boundingBox())!;
    const height = box.width * 0.62;
    await page.screenshot({
      path: file('step-mark'),
      clip: { ...box, y: box.y + box.height - height, height },
    });
  });

  for (const [name, exercise, screen, prepare] of [
    [
      'check',
      'changed-bank-details',
      'thread',
      async (page: Page) => {
        await page.getByRole('button', { name: /Compare the address/ }).click();
        await page.getByRole('button', { name: 'Open the supplier record' }).click();
        return page.getByRole('heading', { name: 'Before you decide, you could' });
      },
    ],
    [
      'decide',
      'contractor-at-the-door',
      'door',
      async (page: Page) => {
        await page.getByRole('radio', { name: /walk him round to reception/ }).check();
        await page.getByRole('radio', { name: 'Fairly sure' }).check();
        return page.getByText('He smiles and nods towards the door');
      },
    ],
  ] as const) {
    test(name, async ({ page }) => {
      await page.setViewportSize({ width: 660, height: 1400 });
      await join(page);
      await openAt(page, exercise, screen);
      const top = await prepare(page);
      await page.mouse.move(0, 0);
      await settle(page);
      const { y } = (await top.boundingBox())!;
      await page.screenshot({
        path: file(`step-${name}`),
        clip: { x: 0, y: y - 24, width: 660, height: 660 * 0.62 },
      });
    });
  }
});

test('debrief', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await openRecord(page, debrief);
  await page.screenshot({ path: file('debrief') });
});

test('situations', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 900 });
  await join(page);
  const columns = [];
  for (const screens of [
    [
      ['car-park-code', 'sign'],
      ['customer-export', 'sheet'],
      ['payslip-notice', 'email'],
    ],
    [
      ['service-desk-call', 'second'],
      ['late-night-prompts', 'prompts'],
      ['voice-note', 'voice'],
    ],
    [
      ['contractor-at-the-door', 'door'],
      ['summarise-this', 'proposal'],
      ['hotel-wifi', 'portal'],
    ],
  ] as const) {
    let column = '';
    for (const [exercise, screen] of screens) {
      await openAt(page, exercise, screen);
      await page.mouse.move(0, 0);
      await settle(page);
      // The window normally grows to fill the page, which would leave gaps here.
      await simulated(page).evaluate((node) => (node.style.minHeight = '0'));
      column += `<img src="${png(await simulated(page).screenshot())}" style="width:100%" />`;
    }
    columns.push(
      `<div style="display:grid;row-gap:26px;align-content:space-between">${column}</div>`,
    );
  }
  await compose(page, {
    path: file('situations'),
    size: [1600, 1460],
    sharp: true,
    body: `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:26px;height:100%;padding:34px">${columns.join('')}</div>`,
  });
});

for (const [name, route] of [
  ['home', '/'],
  ['progress', '/progress'],
] as const) {
  test(name, async ({ page }) => {
    await openRecord(page, route);
    await page.screenshot({ path: file(name) });
  });
}

test('phones', async ({ page, browser }) => {
  const images = await Promise.all([
    onPhone(browser, 'light', async (small) => {
      await join(small);
      await small.goto('/#/exercises/payslip-notice/play');
      await expect(simulated(small)).toBeVisible();
    }),
    onPhone(browser, 'light', async (small) => {
      await openRecord(small, debrief);
      await scrollToTheNotes(small);
    }),
    onPhone(browser, 'dark', async (small) => {
      await join(small);
      await openAt(small, 'late-night-prompts', 'prompts');
    }),
    onPhone(browser, 'dark', async (small) => {
      await openRecord(small, '/progress');
      await small.getByRole('heading', { name: 'What you notice' }).evaluate((heading) => {
        window.scrollTo(0, heading.getBoundingClientRect().top + window.scrollY - 24);
      });
    }),
  ]);
  await compose(page, {
    path: file('phones'),
    size: [1600, 820],
    sharp: true,
    body: `<div style="display:grid;grid-template-columns:repeat(4,340px);justify-content:space-between;padding:70px 60px">${images
      .map((image) => `<div class="phone"><img src="${image}" /></div>`)
      .join('')}</div>`,
  });
});
