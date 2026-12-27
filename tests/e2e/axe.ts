import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect } from './fixtures';

const segment = 'span[role="button"]';

export async function expectNoViolations(page: Page, name: string) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  const found = violations
    // Axe treats a wrapped sentence as one large box, so those are measured line by line below.
    .filter(({ id, nodes }) => id !== 'target-size' || !nodes.every(isSegment))
    .map(({ id, nodes }) => `${name}: ${id} at ${nodes[0]?.target.join(' ')}`);
  expect(found).toEqual([]);
  expect(await crowdedSegments(page), name).toEqual([]);
}

const isSegment = ({ html }: { html: string }) =>
  html.startsWith('<span') && html.includes('role="button"');

/** Pairs of markable segments whose lines sit less than 24 pixels apart. */
function crowdedSegments(page: Page) {
  return page.locator(segment).evaluateAll((elements) => {
    const lines = elements.flatMap((element) =>
      [...element.getClientRects()].map((rect) => ({ element, rect })),
    );
    return lines.flatMap((a, index) =>
      lines
        .slice(index + 1)
        .filter((b) => {
          const sideBySide = a.rect.right <= b.rect.left + 1 || b.rect.right <= a.rect.left + 1;
          const apart = Math.abs(a.rect.y + a.rect.height / 2 - (b.rect.y + b.rect.height / 2));
          return a.element !== b.element && !sideBySide && apart < 23.9;
        })
        .map((b) => `${a.element.textContent} / ${b.element.textContent}`),
    );
  });
}
