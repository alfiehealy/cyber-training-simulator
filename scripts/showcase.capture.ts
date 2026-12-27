import { test } from '@playwright/test';
import { compose, logo, png } from './compose';
import { freezeTime, openRecord } from './screens';

const folder = 'docs/showcase';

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
  const image = png(await screen.screenshot());
  await compose(page, {
    path: `${folder}/social-preview.png`,
    size: [1200, 630],
    body: `<div style="position:absolute;left:64px;top:60px;width:400px">
       <p class="name" style="font-size:24px">${logo(28)}Second Look</p>
       <h1 style="font-size:54px;margin-top:112px">Would you have noticed?</h1>
       <p style="font-size:24px;margin-top:22px">Cyber security training built around realistic workplace decisions</p>
     </div>
     <img src="${image}" style="position:absolute;left:500px;top:92px;width:644px" />`,
  });
});

test('portrait image', async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 1100 });
  await openRecord(page, '/results/demo-payslip-notice-21');
  await page.getByRole('heading', { name: '08:52' }).evaluate((heading) => {
    window.scrollTo(0, heading.getBoundingClientRect().top + window.scrollY - 24);
  });
  const image = png(await page.screenshot());
  await compose(page, {
    path: `${folder}/linkedin-portrait.png`,
    size: [1080, 1350],
    body: `<p class="name" style="position:absolute;left:64px;top:56px;font-size:28px">${logo(32)}Second Look</p>
     <h1 style="position:absolute;left:64px;top:128px;font-size:64px">Would you have noticed?</h1>
     <img src="${image}" style="position:absolute;left:64px;top:244px;width:952px" />`,
  });
});
