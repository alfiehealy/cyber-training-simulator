import { readFile } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import { test } from '@playwright/test';
import { freezeTime, openRecord, settle } from './screens';

const folder = 'docs/showcase';

const dataUrl = (type: string, content: Buffer) =>
  `data:${type};base64,${content.toString('base64')}`;

/** Lays real captures of the app out on a plain background, using the app's own type and colours. */
async function compose(page: Page, name: string, size: [number, number], body: string) {
  const [width, height] = size;
  const font = await readFile(
    'node_modules/@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2',
  );
  await page.setViewportSize({ width, height });
  await page.goto('about:blank');
  await page.setContent(`
    <style>
      @font-face { font-family: Atkinson; font-weight: 200 800; src: url(${dataUrl('font/woff2', font)}); }
      * { box-sizing: border-box; margin: 0; }
      body { position: relative; width: ${width}px; height: ${height}px; overflow: hidden;
        background: #0d2b2f; color: #f1f6f5; font-family: Atkinson; }
      img { position: absolute; display: block; border-radius: 6px; }
      h1 { font-weight: 680; letter-spacing: -0.02em; line-height: 1.08; }
      p { color: #a9bebf; line-height: 1.4; }
      .name { display: flex; align-items: center; gap: 14px; color: #f1f6f5; font-weight: 650; }
    </style>${body}`);
  await settle(page);
  await page.screenshot({ path: `${folder}/${name}.png`, scale: 'css' });
}

const logo = (height: number) => `
  <svg width="${height * 1.5}" height="${height}" viewBox="0 0 42 28" fill="none">
    <path d="M21 5.05a11.5 11.5 0 0 1 0 17.9 11.5 11.5 0 0 1 0-17.9Z" fill="#ffd83d" />
    <circle cx="14" cy="14" r="11.5" stroke="#f1f6f5" stroke-width="2.4" />
    <circle cx="28" cy="14" r="11.5" stroke="#f1f6f5" stroke-width="2.4" />
  </svg>`;

test.beforeEach(({ page }) => freezeTime(page));

test('screenshot for the post', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1080 });
  await openRecord(page, '/results/demo-payslip-notice-21');
  await page.screenshot({ path: `${folder}/linkedin-screenshot.png` });
});

test('social preview', async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 1600 });
  await openRecord(page, '/results/demo-payslip-notice-21');
  const screen = page.getByRole('region', { name: 'The screen at 08:52, with notes' });
  const image = dataUrl('image/png', await screen.screenshot());
  await compose(
    page,
    'social-preview',
    [1200, 630],
    `<div style="position:absolute;left:64px;top:60px;width:400px">
       <p class="name" style="font-size:24px">${logo(28)}Second Look</p>
       <h1 style="font-size:54px;margin-top:112px">Would you have noticed?</h1>
       <p style="font-size:24px;margin-top:22px">Cyber security training built around realistic workplace decisions</p>
     </div>
     <img src="${image}" style="left:500px;top:92px;width:644px" />`,
  );
});

test('portrait image', async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 1100 });
  await openRecord(page, '/results/demo-payslip-notice-21');
  await page.getByRole('heading', { name: '08:52' }).evaluate((heading) => {
    window.scrollTo(0, heading.getBoundingClientRect().top + window.scrollY - 24);
  });
  const image = dataUrl('image/png', await page.screenshot());
  await compose(
    page,
    'linkedin-portrait',
    [1080, 1350],
    `<p class="name" style="position:absolute;left:64px;top:56px;font-size:28px">${logo(32)}Second Look</p>
     <h1 style="position:absolute;left:64px;top:128px;font-size:64px">Would you have noticed?</h1>
     <img src="${image}" style="left:64px;top:244px;width:952px" />`,
  );
});
