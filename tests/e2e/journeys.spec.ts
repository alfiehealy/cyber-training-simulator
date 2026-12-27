import { choose, expect, join, openDemo, test } from './fixtures';

test('a new learner is welcomed, and only once', async ({ page }) => {
  await page.goto('/#/exercises');
  await expect(page.getByRole('heading', { name: 'Would you have noticed?' })).toBeVisible();

  const address = page.getByText('merrowhale-support.example').filter({ visible: true });
  await expect(address).toHaveCount(0);
  await page.getByRole('button', { name: 'Merrow Hale Service Desk' }).click();
  await expect(address).toHaveCount(1);

  await page.getByLabel('Your name').fill('Sam Reed');
  await page.getByRole('button', { name: 'Start training' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Exercises' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Exercises' })).toBeVisible();
  await page.goto('/#/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Sam');
});

test('sound decisions lead to a sound result', async ({ page }) => {
  await join(page);
  await page.getByRole('link', { name: 'Open exercise' }).click();
  await expect(page.getByRole('heading', { name: 'The payslip notice' })).toBeVisible();
  await page.getByRole('link', { name: 'Start', exact: true }).click();

  await page.getByRole('button', { name: 'Merrow Hale Payroll' }).click();
  await page.getByRole('button', { name: 'Look up Payroll in the staff directory' }).click();
  await expect(page.getByText('payroll@merrowhale.example, extension 4120')).toBeVisible();
  await choose(page, /Use the Report button/, 'Certain');
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { level: 2, name: '09:04' })).toBeVisible();
  await choose(page, /Ring him: stop/);
  await page.getByRole('button', { name: 'Look back at your decisions' }).click();

  await expect(page).toHaveURL(/#\/results\//);
  await expect(page.getByText('Sound decision', { exact: true })).toHaveCount(2);
  await expect(page.getByText('What you checked first')).toBeVisible();
  await expect(page.getByText('You noticed this')).toHaveCount(1);
  await expect(page.getByText('payroll@merrowhale-people.example')).toBeVisible();
});

test('unsafe decisions branch to a different story and are explained', async ({ page }) => {
  await join(page);
  await page.goto('/#/exercises/payslip-notice/play');
  await choose(page, /Open the link and judge/);
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByText('Sign in to the People portal')).toBeVisible();
  await choose(page, /Copy your password over/, 'Certain');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { level: 2, name: '09:21' })).toBeVisible();
  await choose(page, /Finish the call, then look into it/, 'Not sure');
  await page.getByRole('button', { name: 'Look back at your decisions' }).click();

  await expect(page).toHaveURL(/#\/results\//);
  await expect(page.getByText('Unsafe decision', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('A sounder choice').first()).toBeVisible();
  await expect(page.getByText('A check that would have settled it')).toBeVisible();

  await page.getByRole('link', { name: 'Home' }).click();
  await expect(page.getByText('You have completed 1 of 13 exercises.')).toBeVisible();
  await expect(page.getByText('Had an unsafe decision')).toBeVisible();
});

test('a decision needs both a choice and a level of confidence', async ({ page }) => {
  await join(page);
  await page.goto('/#/exercises/payslip-notice/play');
  const confirm = page.getByRole('button', { name: 'Confirm decision' });
  await confirm.click();
  await expect(page.getByRole('alert')).toHaveText('Choose what you would do first.');
  await page.getByRole('radio', { name: /Use the Report button/ }).check();
  await expect(page.getByRole('alert')).toHaveText('Say how sure you are first.');
  await page.getByRole('radio', { name: 'Certain' }).check();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await confirm.dblclick();
  await expect(page.getByRole('heading', { name: 'What happened' })).toBeVisible();
});

test('an unfinished exercise survives a refresh and can be picked up later', async ({ page }) => {
  await join(page);
  await page.goto('/#/exercises/payslip-notice/play');
  await choose(page, /Open the link and judge/);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: /merrowhale-people\.example\/payslips/ }).click();

  const options = page.getByRole('radio');
  const before = await options.evaluateAll((inputs) =>
    inputs.map((input) => input.parentElement?.textContent),
  );
  await page.reload();
  await expect(page.getByText('1 thing')).toBeVisible();
  expect(
    await options.evaluateAll((inputs) => inputs.map((input) => input.parentElement?.textContent)),
  ).toEqual(before);

  await page.getByRole('link', { name: 'Save and leave' }).click();
  await page.getByRole('link', { name: 'Carry on' }).click();
  await expect(page.getByText('Sign in to the People portal')).toBeVisible();
});

test('an exercise can be started again from the beginning', async ({ page }) => {
  await join(page);
  await page.goto('/#/exercises/payslip-notice/play');
  await choose(page, /Open the link and judge/);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Sign in to the People portal')).toBeVisible();

  await page.goto('/#/exercises/payslip-notice');
  await page.getByRole('button', { name: 'Start from the beginning' }).click();
  await page.getByRole('button', { name: 'Discard and start again' }).click();
  await expect(page.getByText('Confirm your details before Friday’s pay run')).toBeVisible();
  await expect(
    page.getByRole('group', { name: 'What do you do with it?' }).getByRole('radio'),
  ).toHaveCount(4);
});

test('an inbox can be worked through in any order, with second thoughts', async ({ page }) => {
  await join(page);
  await page.goto('/#/exercises/monday-inbox/play');
  const messages = page.getByRole('navigation', { name: 'Messages' }).getByRole('button');
  await expect(messages).toHaveCount(8);

  await messages.nth(3).click();
  await page.getByRole('button', { name: /^Treat as genuine/ }).click();
  await page.getByRole('button', { name: 'Change this decision' }).click();
  await page.getByRole('button', { name: /^Report as suspicious/ }).click();
  await expect(page.getByText('1 of 8 messages dealt with')).toBeVisible();

  for (let handled = 1; handled < 8; handled++) {
    await page.getByRole('button', { name: 'Next message' }).click();
    await page.getByRole('button', { name: /^Report as suspicious/ }).click();
  }
  await page.getByRole('button', { name: 'Finish and look back' }).click();

  await expect(
    page.getByRole('heading', { name: /4 genuine messages were held up/ }),
  ).toBeVisible();
  await expect(page.getByText('Sound decision', { exact: true })).toHaveCount(4);
  await expect(page.getByText('Partly right', { exact: true })).toHaveCount(4);
});

test('sample data stays apart from the learner’s own record', async ({ page }) => {
  await join(page, 'Sam');
  await page.goto('/#/settings');
  await page.getByRole('button', { name: 'Show sample data' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Alex');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Alex');

  await page.getByRole('button', { name: 'Leave the demonstration' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Sam');
  await page.goto('/#/progress');
  await expect(page.getByText('Nothing to show yet')).toBeVisible();
});

test('leaving the demonstration part way through an exercise leaves nothing behind', async ({
  page,
}) => {
  await join(page, 'Sam');
  await page.goto('/#/settings');
  await page.getByRole('button', { name: 'Show sample data' }).click();
  await page.goto('/#/exercises/hotel-wifi/play');
  await expect(page.getByRole('heading', { name: 'The hotel Wi-Fi' })).toBeVisible();

  await page.getByRole('button', { name: 'Leave the demonstration' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Sam');
  await expect(page.getByText('Up next')).toBeVisible();
  await expect(page.getByText('Carry on with')).toHaveCount(0);
});

test('no page scrolls sideways', async ({ page }) => {
  await openDemo(page);
  for (const route of [
    '/',
    '/exercises',
    '/exercises/monday-inbox',
    '/exercises/monday-inbox/play',
    '/exercises/customer-export/play',
    '/exercises/car-park-code/play',
    '/results/demo-monday-inbox',
    '/results/demo-customer-export-5',
    '/progress',
    '/guidance',
    '/settings',
  ]) {
    await page.goto(`/#${route}`);
    await expect(page.locator('h1')).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, route).toBe(0);
  }
});
