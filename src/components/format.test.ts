import { describe, expect, it } from 'vitest';
import { formatRelativeDay, plural } from './format';

describe('describing when something happened', () => {
  const now = new Date(2026, 2, 24, 9, 0);

  it.each([
    [new Date(2026, 2, 24, 0, 5), 'today'],
    [new Date(2026, 2, 23, 23, 55), 'yesterday'],
    [new Date(2026, 2, 14, 12, 0), '10 days ago'],
    [new Date(2026, 1, 24, 12, 0), '4 weeks ago'],
    [new Date(2025, 8, 1, 12, 0), '1 Sept 2025'],
  ])('%s is %s', (date, expected) => {
    expect(formatRelativeDay(date, now)).toBe(expected);
  });
});

it('only adds an s when there is not exactly one', () => {
  expect([0, 1, 2].map((count) => plural(count, 'attempt'))).toEqual([
    '0 attempts',
    '1 attempt',
    '2 attempts',
  ]);
});
