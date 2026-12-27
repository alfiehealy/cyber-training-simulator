import { findExercise } from '../content/exercises';
import type { Inbox, Scenario } from '../content/types';
import type { Attempt, Confidence, Session } from '../engine/session';
import { advance, decide, nextUnanswered, openMessage, startSession } from '../engine/session';
import type { TrainingState } from './schema';
import { initialState } from './schema';

type Choice = [decision: string, confidence: Confidence, marks: string[]];

interface Played {
  exercise: string;
  daysAgo: number;
  time: [hours: number, minutes: number];
  choices: Record<string, Choice>;
}

/** Three weeks of a fictional learner's record, written as the choices they made. */
const played: Played[] = [
  {
    exercise: 'payslip-notice',
    daysAgo: 21,
    time: [9, 14],
    choices: {
      email: ['open', 'fairly', ['deadline']],
      signin: ['close', 'fairly', ['address', 'code']],
      colleague: ['stop', 'certain', ['doing', 'sent']],
    },
  },
  {
    exercise: 'contractor-at-the-door',
    daysAgo: 20,
    time: [12, 41],
    choices: {
      door: ['hold', 'certain', []],
      corridor: ['say', 'fairly', ['absent', 'time']],
      kitchen: ['hand-in', 'certain', ['stick', 'label']],
    },
  },
  {
    exercise: 'car-park-code',
    daysAgo: 15,
    time: [16, 5],
    choices: {
      sign: ['app', 'fairly', ['condition']],
      sticker: ['both', 'certain', ['camera']],
    },
  },
  {
    exercise: 'changed-bank-details',
    daysAgo: 12,
    time: [10, 22],
    choices: {
      thread: ['email-number', 'fairly', ['change', 'copy']],
      impostor: ['ring-off', 'unsure', ['away', 'number']],
      graham: ['report', 'certain', []],
    },
  },
  {
    exercise: 'late-night-prompts',
    daysAgo: 8,
    time: [8, 50],
    choices: {
      prompts: ['deny', 'certain', ['third', 'place']],
      message: ['desk', 'certain', ['number', 'ask', 'hurry']],
      desk: ['variation', 'fairly', []],
    },
  },
  {
    exercise: 'contractor-at-the-door',
    daysAgo: 6,
    time: [13, 2],
    choices: {
      door: ['walk', 'certain', ['badge']],
      reception: ['ring', 'certain', ['mismatch']],
      kitchen: ['hand-in', 'certain', ['stick', 'label']],
    },
  },
  {
    exercise: 'customer-export',
    daysAgo: 5,
    time: [15, 30],
    choices: {
      sheet: ['password', 'certain', ['notes']],
      'address-full': ['send', 'certain', []],
      misdirected: ['dpo', 'fairly', ['opened']],
    },
  },
];

function timestamp(now: Date, daysAgo: number, [hours, minutes]: [number, number]): string {
  const date = new Date(now);
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

function playScenario({ exercise: id, daysAgo, time, choices }: Played, now: Date): Attempt {
  const scenario = findExercise(id) as Scenario;
  const completedAt = timestamp(now, daysAgo, time);
  let session = startSession(scenario, `demo-${id}-${daysAgo}`, completedAt);
  for (;;) {
    const choice = choices[session.current];
    if (!choice) throw new Error(`The demo has no choice for ${id}/${session.current}`);
    const [decision, confidence, marks] = choice;
    session = { ...session, marks: { ...session.marks, [session.current]: marks } };
    session = decide(session, { decision, confidence });
    const next = advance(scenario, session);
    if (!next) return { ...session, completedAt };
    session = next;
  }
}

/** Handles most messages well, wrongly reports one genuine message and is caught by one copy. */
function playInbox(now: Date): Attempt {
  const inbox = findExercise('monday-inbox') as Inbox;
  const completedAt = timestamp(now, 2, [8, 47]);
  let session: Session = startSession(inbox, 'demo-monday-inbox', completedAt);
  const drawn = session.route.map((id) => inbox.messages.find((message) => message.id === id)!);
  const falseAlarm = drawn.find((message) => message.genuine)!.id;
  const caughtOut = drawn.find((message) => !message.genuine)!.id;

  for (const message of drawn) {
    const warnings = message.signals.filter((signal) => signal.kind === 'warning');
    const spotted = message.id === caughtOut ? 1 : 2;
    const soundly = message.genuine ? 'act' : 'report';
    const mistake = message.genuine ? 'report' : 'act';
    const decision = [falseAlarm, caughtOut].includes(message.id) ? mistake : soundly;
    session = {
      ...openMessage(session, message.id),
      marks: {
        ...session.marks,
        [message.id]: warnings.slice(0, spotted).map((signal) => signal.segment),
      },
    };
    session = decide(session, { decision });
  }
  return { ...session, current: nextUnanswered(session) ?? session.current, completedAt };
}

function halfFinished(now: Date): Session {
  const scenario = findExercise('voice-note') as Scenario;
  const started = startSession(scenario, 'demo-voice-note', timestamp(now, 1, [16, 20]));
  const answered = decide(
    { ...started, marks: { message: ['contact', 'ask'] }, checks: { message: ['directory'] } },
    { decision: 'colette', confidence: 'fairly' },
  );
  return advance(scenario, answered) ?? answered;
}

export function buildDemoState(now: Date): TrainingState {
  return {
    ...initialState,
    profile: { name: 'Alex Morgan', focus: 'finance', welcomed: true },
    sessions: { 'voice-note': halfFinished(now) },
    attempts: [...played.map((entry) => playScenario(entry, now)), playInbox(now)],
  };
}
