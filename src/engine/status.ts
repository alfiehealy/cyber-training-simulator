import type { Exercise } from '../content/types';
import type { GradedAttempt } from './insights';
import { isDue } from './insights';
import type { Session } from './session';
import { unfinishedSession } from './session';

export type ExerciseStatus = 'new' | 'started' | 'due' | 'done';

export function statusOf(
  exercise: Exercise,
  sessions: Record<string, Session>,
  latest: Map<string, GradedAttempt>,
  now: Date,
): ExerciseStatus {
  if (unfinishedSession(exercise, sessions)) return 'started';
  const entry = latest.get(exercise.id);
  if (!entry) return 'new';
  return isDue(entry, now) ? 'due' : 'done';
}
