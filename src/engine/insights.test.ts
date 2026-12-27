import { describe, expect, it } from 'vitest';
import { attempt, inbox, scenario } from '../test/fixtures';
import { gradeAll, isDue, latestByExercise, reviewDate, share, summarise } from './insights';
import { recommend } from './recommend';
import { statusOf } from './status';

const exercises = [scenario, inbox];
const clicked = {
  route: ['first', 'second'],
  answers: {
    first: { decision: 'click', confidence: 'certain' as const },
    second: { decision: 'tell', confidence: 'unsure' as const },
  },
};
const on = (date: string) => new Date(`${date}T12:00:00.000Z`);

describe('summarising a record', () => {
  it('has nothing to report before the first attempt', () => {
    const insights = summarise(exercises, []);
    expect(insights.byCue).toEqual([]);
    expect(share(insights.decisions)).toBe(0);
    expect(insights.byTopic.messages.completed).toEqual({ hit: 0, of: 2 });
  });

  it('counts decisions, signs and confidence across attempts', () => {
    const graded = gradeAll(exercises, [
      attempt({ marks: { first: ['one-from'] } }),
      attempt({ id: 'attempt-2', completedAt: '2026-03-02T09:00:00.000Z', ...clicked }),
    ]);
    const insights = summarise(exercises, graded);
    expect(insights.decisions).toEqual({ hit: 2, of: 3 });
    expect(insights.warnings).toEqual({ hit: 1, of: 4 });
    expect(insights.genuine).toEqual({ hit: 1, of: 1 });
    expect(insights.byConfidence.certain).toEqual({ hit: 1, of: 2 });
    expect(insights.byTopic.messages.completed).toEqual({ hit: 1, of: 2 });
  });

  it('lists the kind of sign that is missed most first', () => {
    const graded = gradeAll(exercises, [attempt({ marks: { first: ['one-from'] } })]);
    expect(summarise(exercises, graded).byCue.map(({ cue }) => cue)).toEqual([
      'destination',
      'sender',
    ]);
  });

  it('ignores attempts at exercises that no longer exist', () => {
    expect(gradeAll(exercises, [attempt({ exerciseId: 'gone' })])).toEqual([]);
  });

  it('treats the last one finished as the current result, even if the clock was wrong', () => {
    const graded = gradeAll(exercises, [
      attempt({ id: 'clock-ahead', completedAt: '2027-03-09T09:00:00.000Z' }),
      attempt({ id: 'latest' }),
    ]);
    expect(graded.map((entry) => entry.attempt.id)).toEqual(['latest', 'clock-ahead']);
    expect(latestByExercise(graded).get(scenario.id)?.attempt.id).toBe('latest');
  });
});

describe('deciding what to repeat', () => {
  const [sound] = gradeAll(exercises, [attempt()]);
  const [unsafe] = gradeAll(exercises, [attempt(clicked)]);

  it('brings an unsafe result back sooner than a sound one', () => {
    expect(reviewDate(unsafe!) < reviewDate(sound!)).toBe(true);
    expect(isDue(unsafe!, on('2026-03-03'))).toBe(false);
    expect(isDue(unsafe!, on('2026-03-05'))).toBe(true);
    expect(isDue(sound!, on('2026-03-05'))).toBe(false);
    expect(isDue(sound!, on('2026-05-01'))).toBe(true);
  });

  it('describes where each exercise stands', () => {
    const status = (sessions = {}, entries = [unsafe!], now = on('2026-03-02')) =>
      statusOf(scenario, sessions, latestByExercise(entries), now);
    expect(status({}, [])).toBe('new');
    expect(status()).toBe('done');
    expect(status({}, [unsafe!], on('2026-03-20'))).toBe('due');
    expect(status({ [scenario.id]: attempt() })).toBe('started');
  });
});

describe('recommending what to do next', () => {
  const now = on('2026-03-20');
  const other = { ...scenario, id: 'other', topic: 'fraud', focus: ['finance'] } as const;
  const harder = { ...scenario, id: 'harder', topic: 'places', level: 'advanced' } as const;
  const pool = [harder, scenario, { ...other, focus: ['finance' as const] }];
  const ids = (...args: Parameters<typeof recommend>) =>
    recommend(...args).map(({ exercise }) => exercise.id);

  it('starts a new learner with the easier exercises', () => {
    expect(ids(pool, [], 'everyone', now)).toEqual([scenario.id, 'other', 'harder']);
  });

  it('moves work that suits the learner up the list', () => {
    expect(ids(pool, [], 'finance', now)[0]).toBe('other');
  });

  it('puts anything due for another go ahead of new exercises, and says why', () => {
    const graded = gradeAll(pool, [attempt(clicked)]);
    const [first] = recommend(pool, graded, 'finance', now);
    expect(first).toMatchObject({ exercise: { id: scenario.id } });
    expect(first!.reason).toMatch(/unsafe decision/);
  });

  it('leaves out exercises that are finished and not yet due', () => {
    const graded = gradeAll(pool, [attempt()]);
    expect(ids(pool, graded, 'everyone', on('2026-03-02'))).not.toContain(scenario.id);
  });
});
