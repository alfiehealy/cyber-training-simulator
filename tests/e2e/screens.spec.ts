import { exercises } from '../../src/content/exercises';
import { expectNoViolations } from './axe';
import { join, openAt, test } from './fixtures';

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} appearance`, () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: 'reduce' } });

    for (const exercise of exercises) {
      test(`every screen in “${exercise.title}” has no detectable problems`, async ({ page }) => {
        test.slow();
        await join(page);
        const screens =
          exercise.kind === 'scenario'
            ? Object.keys(exercise.steps)
            : exercise.messages.map((message) => message.id);
        for (const screen of screens) {
          await openAt(page, exercise.id, screen);
          await expectNoViolations(page, screen);
        }
      });
    }
  });
}
