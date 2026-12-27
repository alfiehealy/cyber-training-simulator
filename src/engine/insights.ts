import type { CueId } from '../content/cues';
import { cues } from '../content/cues';
import type { TopicId } from '../content/topics';
import { topicIds } from '../content/topics';
import type { Exercise, Quality } from '../content/types';
import type { Result } from './grading';
import { gradeAttempt } from './grading';
import type { Attempt, Confidence } from './session';

const DAY = 86_400_000;

/** Days until an exercise is worth repeating. Sooner after a poor result, later once it is secure. */
const reviewAfterDays: Record<Quality, number> = { unsafe: 3, partial: 14, sound: 45 };

export interface GradedAttempt {
  attempt: Attempt;
  exercise: Exercise;
  result: Result;
}

export interface Tally {
  hit: number;
  of: number;
}

export interface Insights {
  decisions: Tally;
  warnings: Tally;
  /** Genuine situations handled without unnecessary alarm. */
  genuine: Tally;
  byTopic: Record<TopicId, { completed: Tally; decisions: Tally; warnings: Tally }>;
  byCue: { cue: CueId; tally: Tally }[];
  byConfidence: Record<Confidence, Tally>;
}

/**
 * Newest first. The order they were finished in is used rather than their dates, because a device
 * clock that was once wrong would otherwise put the wrong result on top for good.
 */
export function gradeAll(exercises: Exercise[], attempts: Attempt[]): GradedAttempt[] {
  return attempts
    .flatMap((attempt) => {
      const exercise = exercises.find((candidate) => candidate.id === attempt.exerciseId);
      const result = exercise && gradeAttempt(exercise, attempt);
      return exercise && result ? [{ attempt, exercise, result }] : [];
    })
    .reverse();
}

const empty = (): Tally => ({ hit: 0, of: 0 });

function count(tally: Tally, hit: boolean) {
  tally.of += 1;
  if (hit) tally.hit += 1;
}

export function share(tally: Tally): number {
  return tally.of === 0 ? 0 : tally.hit / tally.of;
}

export function latestByExercise(graded: GradedAttempt[]): Map<string, GradedAttempt> {
  const latest = new Map<string, GradedAttempt>();
  for (const entry of graded) {
    if (!latest.has(entry.exercise.id)) latest.set(entry.exercise.id, entry);
  }
  return latest;
}

export function summarise(exercises: Exercise[], graded: GradedAttempt[]): Insights {
  const insights: Insights = {
    decisions: empty(),
    warnings: empty(),
    genuine: empty(),
    byTopic: Object.fromEntries(
      topicIds.map((topic) => [
        topic,
        { completed: empty(), decisions: empty(), warnings: empty() },
      ]),
    ) as Insights['byTopic'],
    byCue: [],
    byConfidence: { unsure: empty(), fairly: empty(), certain: empty() },
  };
  const byCue = new Map<CueId, Tally>();
  const latest = latestByExercise(graded);

  for (const exercise of exercises) {
    count(insights.byTopic[exercise.topic].completed, latest.has(exercise.id));
  }

  for (const { exercise, result } of graded) {
    const topic = insights.byTopic[exercise.topic];
    for (const moment of result.moments) {
      const sound = moment.quality === 'sound';
      count(insights.decisions, sound);
      count(topic.decisions, sound);
      if (moment.genuine) count(insights.genuine, sound);
      if (moment.confidence) count(insights.byConfidence[moment.confidence], sound);

      for (const [signals, noticed] of [
        [moment.noticed, true],
        [moment.missed, false],
      ] as const) {
        for (const signal of signals) {
          count(insights.warnings, noticed);
          count(topic.warnings, noticed);
          const tally = byCue.get(signal.cue) ?? empty();
          count(tally, noticed);
          byCue.set(signal.cue, tally);
        }
      }
    }
  }

  insights.byCue = (Object.keys(cues) as CueId[])
    .flatMap((cue) => {
      const tally = byCue.get(cue);
      return tally ? [{ cue, tally }] : [];
    })
    .sort((a, b) => share(a.tally) - share(b.tally));

  return insights;
}

export function reviewDate(entry: GradedAttempt): Date {
  return new Date(
    Date.parse(entry.attempt.completedAt) + reviewAfterDays[entry.result.overall] * DAY,
  );
}

export function isDue(entry: GradedAttempt, now: Date): boolean {
  return reviewDate(entry) <= now;
}
