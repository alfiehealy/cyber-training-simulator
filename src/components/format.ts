import type { Tally } from '../engine/insights';
import { share } from '../engine/insights';

const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const dayTime = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});
const relative = new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto' });

export const formatDate = (value: string | Date) => day.format(new Date(value));

export const formatDateTime = (value: string | Date) => dayTime.format(new Date(value));

export function formatRelativeDay(value: string | Date, now: Date): string {
  const midnight = (date: Date) => new Date(date).setHours(0, 0, 0, 0);
  const days = Math.round((midnight(new Date(value)) - midnight(now)) / 86_400_000);
  if (Math.abs(days) < 14) return relative.format(days, 'day');
  if (Math.abs(days) < 60) return relative.format(Math.round(days / 7), 'week');
  return formatDate(value);
}

export const formatPercent = (tally: Tally) => `${Math.round(share(tally) * 100)}%`;

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;
