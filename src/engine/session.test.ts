import { describe, expect, it } from 'vitest';
import { inbox, scenario } from '../test/fixtures';
import {
  advance,
  canResume,
  decide,
  isAnswered,
  nextUnanswered,
  openMessage,
  orderedDecisions,
  reopen,
  runCheck,
  startSession,
  toggleMark,
} from './session';

const startedAt = '2026-03-01T09:00:00.000Z';
const begin = (id = 'session-1') => startSession(scenario, id, startedAt);

describe('a scenario', () => {
  it('starts at the first step', () => {
    expect(begin()).toMatchObject({ route: ['first'], current: 'first', answers: {} });
  });

  it('adds and removes marks', () => {
    const marked = toggleMark(begin(), 'one-from');
    expect(marked.marks.first).toEqual(['one-from']);
    expect(toggleMark(marked, 'one-from').marks.first).toEqual([]);
  });

  it('records a check once', () => {
    const checked = runCheck(runCheck(begin(), 'lookup'), 'lookup');
    expect(checked.checks.first).toEqual(['lookup']);
  });

  it('freezes marks, checks and the answer once a decision is made', () => {
    const decided = decide(begin(), { decision: 'report', confidence: 'certain' });
    expect(toggleMark(decided, 'one-from')).toBe(decided);
    expect(runCheck(decided, 'lookup')).toBe(decided);
    expect(decide(decided, { decision: 'click', confidence: 'unsure' })).toBe(decided);
  });

  it('follows the branch that was chosen', () => {
    const next = advance(scenario, decide(begin(), { decision: 'click', confidence: 'fairly' }));
    expect(next).toMatchObject({ current: 'second', route: ['first', 'second'] });
  });

  it('ends when the chosen decision leads to an ending', () => {
    expect(
      advance(scenario, decide(begin(), { decision: 'report', confidence: 'fairly' })),
    ).toBeNull();
  });

  it('stays put until something has been decided', () => {
    const session = begin();
    expect(advance(scenario, session)).toBe(session);
  });

  it('keeps the order of options for the length of a session', () => {
    const step = scenario.steps.first!;
    const order = (id: string) => orderedDecisions(step, begin(id)).map((decision) => decision.id);
    expect(order('a')).toEqual(order('a'));

    const orders = new Set(Array.from({ length: 20 }, (_, i) => order(`session-${i}`).join()));
    expect(orders.size).toBe(2);
  });

  it('cannot be resumed once a step or a decision in it has been removed', () => {
    const decided = decide(begin(), { decision: 'click', confidence: 'fairly' });
    expect(canResume(scenario, begin())).toBe(true);
    expect(canResume(scenario, decided)).toBe(true);

    expect(canResume(scenario, { ...begin(), route: ['first', 'gone'], current: 'gone' })).toBe(
      false,
    );
    expect(canResume(scenario, decide(begin(), { decision: 'renamed' }))).toBe(false);
    expect(canResume(scenario, { ...begin(), current: 'second' })).toBe(false);
  });
});

describe('an inbox', () => {
  const open = (id = 'session-1') => startSession(inbox, id, startedAt);

  it('draws the right mix, and a different one next time', () => {
    const draws = Array.from({ length: 20 }, (_, i) => open(`session-${i}`).route);
    for (const route of draws) {
      expect(route.filter((id) => id.startsWith('g'))).toHaveLength(2);
      expect(route.filter((id) => id.startsWith('s'))).toHaveLength(2);
      expect(new Set(route).size).toBe(4);
    }
    expect(new Set(draws.map((route) => [...route].sort().join())).size).toBeGreaterThan(1);
  });

  it('shows what was drawn in the order the inbox lists it', () => {
    const listed = inbox.messages.map((message) => message.id);
    const { route } = open();
    expect(route).toEqual(listed.filter((id) => route.includes(id)));
  });

  it('only opens messages that were drawn', () => {
    const session = open();
    const missing = inbox.messages.find((message) => !session.route.includes(message.id))!;
    expect(openMessage(session, missing.id)).toBe(session);
    expect(openMessage(session, session.route[2]!).current).toBe(session.route[2]);
  });

  it('moves on to the next message without an answer, wrapping round to the start', () => {
    const [first, second, third, last] = open().route as [string, string, string, string];
    let session = decide(openMessage(open(), last), { decision: 'act' });
    expect(nextUnanswered(session)).toBe(first);
    session = decide(openMessage(session, second), { decision: 'act' });
    expect(nextUnanswered(session)).toBe(third);
  });

  it('is finished once every message has an answer, and not after one is reopened', () => {
    let session = open();
    for (const id of session.route) {
      expect(isAnswered(session)).toBe(false);
      session = decide(openMessage(session, id), { decision: 'report' });
    }
    expect(isAnswered(session)).toBe(true);
    expect(nextUnanswered(session)).toBeUndefined();
    expect(isAnswered(reopen(session))).toBe(false);
  });
});
