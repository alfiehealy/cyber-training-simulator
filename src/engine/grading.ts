import type { Check, Ending, Exercise, Quality, Signal, Surface } from '../content/types';
import type { Attempt, Confidence } from './session';
import { chosenDecision, findStep, isTriage } from './session';

/** One decision, joined back up with the content it was made against. */
export interface Moment {
  id: string;
  surface: Surface;
  genuine: boolean;
  quality: Quality;
  chosen: string;
  feedback: string;
  outcome?: string;
  better?: string;
  confidence?: Confidence;
  noticed: Signal[];
  missed: Signal[];
  reassurances: Signal[];
  /** Marks on things that were not warning signs. */
  otherMarks: { segment: string; signal?: Signal }[];
  checksMade: Check[];
  decisiveCheckMissed?: Check;
}

export interface Result {
  moments: Moment[];
  ending: Ending;
  overall: Quality;
  sound: number;
  noticed: number;
  warnings: number;
}

export const overallNames: Record<Quality, string> = {
  sound: 'Sound throughout',
  partial: 'Mostly sound',
  unsafe: 'Had an unsafe decision',
};

export const confidenceNames: Record<Confidence, string> = {
  certain: 'Certain',
  fairly: 'Fairly sure',
  unsure: 'Not sure',
};

export const triageLabels = {
  act: 'Treat as genuine',
  verify: 'Check another way first',
  report: 'Report as suspicious',
} as const;

function readSignals(signals: Signal[], marks: string[]) {
  const warnings = signals.filter((signal) => signal.kind === 'warning');
  return {
    noticed: warnings.filter((signal) => marks.includes(signal.segment)),
    missed: warnings.filter((signal) => !marks.includes(signal.segment)),
    reassurances: signals.filter((signal) => signal.kind === 'reassurance'),
    otherMarks: marks
      .filter((segment) => !warnings.some((signal) => signal.segment === segment))
      .map((segment) => ({
        segment,
        signal: signals.find((signal) => signal.segment === segment),
      })),
  };
}

function gradeMoment(exercise: Exercise, attempt: Attempt, id: string): Moment | undefined {
  const answer = attempt.answers[id];
  if (!answer) return undefined;
  const marks = attempt.marks[id] ?? [];

  if (exercise.kind === 'inbox') {
    const message = exercise.messages.find((candidate) => candidate.id === id);
    if (!message || !isTriage(answer.decision)) return undefined;
    const verdict = message.verdicts[answer.decision];
    const better = message.genuine ? 'act' : 'report';
    return {
      id,
      surface: message.surface,
      genuine: message.genuine,
      quality: verdict.quality,
      chosen: triageLabels[answer.decision],
      feedback: verdict.feedback,
      better: verdict.quality === 'sound' ? undefined : triageLabels[better],
      ...readSignals(message.signals, marks),
      checksMade: [],
    };
  }

  const step = findStep(exercise, id);
  const decision = step && chosenDecision(step, answer);
  if (!step || !decision) return undefined;
  const checksMade = (step.checks ?? []).filter((check) => attempt.checks[id]?.includes(check.id));
  return {
    id,
    surface: step.surface,
    genuine: !step.signals.some((signal) => signal.kind === 'warning'),
    quality: decision.quality,
    chosen: decision.label,
    feedback: decision.feedback,
    outcome: decision.outcome,
    better:
      decision.quality === 'sound'
        ? undefined
        : step.decisions.find((candidate) => candidate.quality === 'sound')?.label,
    confidence: answer.confidence,
    ...readSignals(step.signals, marks),
    checksMade,
    decisiveCheckMissed: step.checks?.find(
      (check) => check.decisive && !checksMade.includes(check),
    ),
  };
}

function inboxEnding(moments: Moment[]): Ending {
  const actedOn = moments.filter((moment) => !moment.genuine && moment.quality === 'unsafe').length;
  const falseAlarms = moments.filter(
    (moment) => moment.genuine && moment.quality !== 'sound',
  ).length;

  if (actedOn > 0) {
    return {
      tone: 'bad',
      title:
        actedOn === 1
          ? 'One suspicious message got through'
          : `${actedOn} suspicious messages got through`,
      summary:
        'It only takes one. The notes below show what was available to spot in each message, and what would have given it away.',
    };
  }
  if (falseAlarms > 0) {
    return {
      tone: 'mixed',
      title:
        falseAlarms === 1
          ? 'Nothing harmful got through, but one genuine message was held up'
          : `Nothing harmful got through, but ${falseAlarms} genuine messages were held up`,
      summary:
        'Caution kept you safe here. The next step is telling an unusual message from a suspicious one, so that real requests still get answered.',
    };
  }
  return {
    tone: 'good',
    title: 'The inbox is clear and nothing harmful got through',
    summary:
      'You separated the genuine requests from the rest, which is harder than simply distrusting everything.',
  };
}

function scenarioEnding(exercise: Exercise, attempt: Attempt): Ending | undefined {
  if (exercise.kind !== 'scenario') return undefined;
  const last = attempt.route.at(-1);
  const step = last ? findStep(exercise, last) : undefined;
  const decision = step && chosenDecision(step, attempt.answers[last!]);
  if (!decision || !('ending' in decision.next)) return undefined;

  const ending = exercise.endings[decision.next.ending];
  const made = attempt.route.map((id) => `${id}/${attempt.answers[id]?.decision}`);
  return ending?.variants?.find(({ after }) => after.some((id) => made.includes(id))) ?? ending;
}

function overallQuality(moments: Moment[]): Quality {
  if (moments.some((moment) => moment.quality === 'unsafe')) return 'unsafe';
  return moments.every((moment) => moment.quality === 'sound') ? 'sound' : 'partial';
}

/** Returns undefined if the exercise has changed too much for a stored attempt to make sense. */
export function gradeAttempt(exercise: Exercise, attempt: Attempt): Result | undefined {
  const moments = attempt.route
    .map((id) => gradeMoment(exercise, attempt, id))
    .filter((moment) => moment !== undefined);
  if (moments.length === 0 || moments.length !== attempt.route.length) return undefined;

  const ending =
    exercise.kind === 'inbox' ? inboxEnding(moments) : scenarioEnding(exercise, attempt);
  if (!ending) return undefined;

  return {
    moments,
    ending,
    overall: overallQuality(moments),
    sound: moments.filter((moment) => moment.quality === 'sound').length,
    noticed: moments.reduce((total, moment) => total + moment.noticed.length, 0),
    warnings: moments.reduce(
      (total, moment) => total + moment.noticed.length + moment.missed.length,
      0,
    ),
  };
}
