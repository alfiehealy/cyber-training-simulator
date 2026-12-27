import type { Page } from '@playwright/test';
import { expect, test as base } from '@playwright/test';
import { findExercise } from '../../src/content/exercises';

/** Fails any test during which the page logs a problem or contacts another host. */
export const test = base.extend<{ clean: void }>({
  clean: [
    async ({ page, baseURL }, use) => {
      const problems: string[] = [];
      page.on('console', (message) => {
        if (['error', 'warning'].includes(message.type())) problems.push(message.text());
      });
      page.on('pageerror', (error) => problems.push(error.message));
      page.on('request', (request) => {
        const { protocol, origin } = new URL(request.url());
        if (protocol.startsWith('http') && origin !== baseURL) problems.push(request.url());
      });
      await use();
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export async function join(page: Page, name = '') {
  await page.goto('/');
  await page.getByLabel('Your name').fill(name);
  await page.getByRole('button', { name: 'Start training' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    /Good (morning|afternoon|evening)/,
  );
}

export async function openDemo(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Look round with sample data' }).click();
  await expect(page.getByText('This is a fictional learner')).toBeVisible();
}

export async function choose(page: Page, option: string | RegExp, sureness = 'Fairly sure') {
  await page.getByRole('radio', { name: option }).check();
  await page.getByRole('radio', { name: sureness, exact: true }).check();
  await page.getByRole('button', { name: 'Confirm decision' }).click();
  await expect(page.getByRole('heading', { name: 'What happened' })).toBeFocused();
}

/** Opens an exercise part way through, as if the learner had already reached this screen. */
export async function openAt(page: Page, exerciseId: string, screen: string) {
  await page.evaluate(
    ([exerciseId, screen]) => {
      const key = 'second-look:training';
      const state = JSON.parse(localStorage.getItem(key) ?? '{}') as { sessions: object };
      const session = {
        id: `at-${screen}`,
        exerciseId,
        startedAt: new Date().toISOString(),
        route: [screen],
        current: screen,
        marks: {},
        checks: {},
        answers: {},
      };
      localStorage.setItem(key, JSON.stringify({ ...state, sessions: { [exerciseId!]: session } }));
    },
    [exerciseId, screen],
  );
  // Loaded before going there, or the page would begin a session of its own in place of this one.
  await page.reload();
  await page.goto(`/#/exercises/${exerciseId}/play`);

  const exercise = findExercise(exerciseId)!;
  if (exercise.kind === 'scenario') {
    const { situation } = exercise.steps[screen]!;
    await expect(page.getByText(situation, { exact: true })).toBeVisible();
  } else {
    const { surface } = exercise.messages.find((message) => message.id === screen)!;
    await expect(page.getByRole('group', { name: surface.subject.text })).toBeVisible();
  }
}
