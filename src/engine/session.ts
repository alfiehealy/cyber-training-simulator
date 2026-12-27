import type { Decision, Exercise, Inbox, Scenario, Step, Triage } from '../content/types';
import { shuffle } from './random';

export type Confidence = 'unsure' | 'fairly' | 'certain';

export interface Answer {
  decision: string;
  /** Not recorded for inbox exercises, where each message is a single quick judgement. */
  confidence?: Confidence;
}

/**
 * What a learner did, and nothing derived from it. Results are always recalculated from this and
 * the current content, so improving a scenario never leaves stale scores in storage.
 */
export interface Session {
  id: string;
  exerciseId: string;
  startedAt: string;
  /** Moments visited, in order. An inbox holds all of its messages from the start. */
  route: string[];
  current: string;
  marks: Record<string, string[]>;
  checks: Record<string, string[]>;
  answers: Record<string, Answer>;
}

export interface Attempt extends Session {
  completedAt: string;
}

/** A different mix each time, in the order the messages are listed. */
function drawMessages(inbox: Inbox, seed: string): string[] {
  const pick = (genuine: boolean, count: number) =>
    shuffle(
      inbox.messages.filter((message) => message.genuine === genuine),
      `${seed}:${genuine}`,
    ).slice(0, count);

  const drawn = [...pick(true, inbox.draw.genuine), ...pick(false, inbox.draw.suspicious)];
  return inbox.messages.filter((message) => drawn.includes(message)).map(({ id }) => id);
}

export function startSession(exercise: Exercise, id: string, startedAt: string): Session {
  const route = exercise.kind === 'inbox' ? drawMessages(exercise, id) : [exercise.start];
  return {
    id,
    exerciseId: exercise.id,
    startedAt,
    route,
    current: route[0]!,
    marks: {},
    checks: {},
    answers: {},
  };
}

export function toggleMark(session: Session, segment: string): Session {
  if (session.answers[session.current]) return session;
  const marks = session.marks[session.current] ?? [];
  return {
    ...session,
    marks: {
      ...session.marks,
      [session.current]: marks.includes(segment)
        ? marks.filter((id) => id !== segment)
        : [...marks, segment],
    },
  };
}

export function runCheck(session: Session, check: string): Session {
  const checks = session.checks[session.current] ?? [];
  if (session.answers[session.current] || checks.includes(check)) return session;
  return { ...session, checks: { ...session.checks, [session.current]: [...checks, check] } };
}

export function decide(session: Session, answer: Answer): Session {
  if (session.answers[session.current]) return session;
  return { ...session, answers: { ...session.answers, [session.current]: answer } };
}

/** Lets an inbox decision be changed until the exercise is finished. */
export function reopen(session: Session): Session {
  const answers = Object.fromEntries(
    Object.entries(session.answers).filter(([id]) => id !== session.current),
  );
  return { ...session, answers };
}

export function openMessage(session: Session, messageId: string): Session {
  return session.route.includes(messageId) ? { ...session, current: messageId } : session;
}

export function findStep(scenario: Scenario, id: string): Step | undefined {
  return Object.hasOwn(scenario.steps, id) ? scenario.steps[id] : undefined;
}

/** A saved session can outlive an edit to the exercise it belongs to. */
export function canResume(exercise: Exercise, session: Session): boolean {
  const stillThere = (id: string) => {
    const answer = session.answers[id];
    if (exercise.kind === 'inbox') {
      const known = exercise.messages.some((message) => message.id === id);
      return known && (!answer || isTriage(answer.decision));
    }
    const step = findStep(exercise, id);
    return step !== undefined && (!answer || chosenDecision(step, answer) !== undefined);
  };
  return session.route.includes(session.current) && session.route.every(stillThere);
}

export function unfinishedSession(
  exercise: Exercise,
  sessions: Record<string, Session>,
): Session | undefined {
  const session = sessions[exercise.id];
  return session && canResume(exercise, session) ? session : undefined;
}

export function currentStep(scenario: Scenario, session: Session): Step {
  const step = findStep(scenario, session.current);
  if (!step) throw new Error(`${scenario.id} has no step "${session.current}"`);
  return step;
}

export function chosenDecision(step: Step, answer: Answer | undefined): Decision | undefined {
  return step.decisions.find((decision) => decision.id === answer?.decision);
}

/** Moves a scenario on from an answered step. Returns null once the story has ended. */
export function advance(scenario: Scenario, session: Session): Session | null {
  const decision = chosenDecision(currentStep(scenario, session), session.answers[session.current]);
  if (!decision) return session;
  if ('ending' in decision.next) return null;
  const { step } = decision.next;
  return { ...session, current: step, route: [...session.route, step] };
}

export function nextUnanswered(session: Session): string | undefined {
  const from = session.route.indexOf(session.current);
  const ordered = [...session.route.slice(from + 1), ...session.route.slice(0, from + 1)];
  return ordered.find((id) => !session.answers[id]);
}

export function isAnswered(session: Session): boolean {
  return session.route.every((id) => session.answers[id]);
}

export function isTriage(value: string): value is Triage {
  return value === 'act' || value === 'verify' || value === 'report';
}

export function orderedDecisions(step: Step, session: Session): Decision[] {
  return shuffle(step.decisions, `${session.id}:${session.current}`);
}
