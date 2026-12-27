import { topics } from '../content/topics';
import type { Exercise, Focus, Level } from '../content/types';
import type { GradedAttempt } from './insights';
import { isDue, latestByExercise, reviewDate, share, summarise } from './insights';

export interface Recommendation {
  exercise: Exercise;
  reason: string;
}

const levelOrder: Record<Level, number> = { foundation: 0, intermediate: 1, advanced: 2 };

const focusReasons: Record<Exclude<Focus, 'everyone'>, string> = {
  finance: 'Chosen because you work with payments or suppliers.',
  people: 'Chosen because you work with personal information.',
  premises: 'Chosen because you work on site or on the move.',
};

/** Enough decisions in a topic for a weak result to mean something. */
const MIN_DECISIONS = 2;

/**
 * Orders what to do next: anything overdue for review, then untried exercises, favouring the
 * learner's weakest topic and their kind of work, and starting with the easier levels.
 */
export function recommend(
  exercises: Exercise[],
  graded: GradedAttempt[],
  focus: Focus,
  now: Date,
): Recommendation[] {
  const latest = latestByExercise(graded);

  const due = [...latest.values()]
    .filter((entry) => isDue(entry, now))
    .sort((a, b) => reviewDate(a).getTime() - reviewDate(b).getTime())
    .map(({ exercise, result }) => ({
      exercise,
      reason:
        result.overall === 'unsafe'
          ? 'Last time ended with an unsafe decision, so it is worth another go.'
          : 'You completed this a while ago. Repeating it helps it stick.',
    }));

  const { byTopic } = summarise(exercises, graded);
  const isWeak = (exercise: Exercise) => {
    const { decisions } = byTopic[exercise.topic];
    return decisions.of >= MIN_DECISIONS && share(decisions) < 0.6;
  };
  const suitsFocus = (exercise: Exercise) => focus !== 'everyone' && exercise.focus.includes(focus);
  const rank = (exercise: Exercise) =>
    levelOrder[exercise.level] - (isWeak(exercise) ? 2 : 0) - (suitsFocus(exercise) ? 1.5 : 0);

  const untried = exercises
    .filter((exercise) => !latest.has(exercise.id))
    .sort((a, b) => rank(a) - rank(b))
    .map((exercise) => ({
      exercise,
      reason: isWeak(exercise)
        ? `More practice with ${topics[exercise.topic].name.toLowerCase()}, where recent decisions were mixed.`
        : suitsFocus(exercise) && focus !== 'everyone'
          ? focusReasons[focus]
          : graded.length === 0
            ? 'A good place to start.'
            : 'You have not tried this one yet.',
    }));

  return [...due, ...untried];
}
