import { describe, expect, it } from 'vitest';
import type { Triage } from '../content/types';
import { attempt, inbox, scenario } from '../test/fixtures';
import { gradeAttempt } from './grading';

describe('grading a scenario', () => {
  it('separates what was noticed from what was missed', () => {
    const result = gradeAttempt(scenario, attempt({ marks: { first: ['one-from'] } }))!;
    const [moment] = result.moments;
    expect(moment!.noticed.map((signal) => signal.segment)).toEqual(['one-from']);
    expect(moment!.missed.map((signal) => signal.segment)).toEqual(['one-link']);
    expect(result).toMatchObject({ noticed: 1, warnings: 2, sound: 1, overall: 'sound' });
  });

  it('explains marks that were not warning signs without counting them', () => {
    const result = gradeAttempt(scenario, attempt({ marks: { first: ['one-to', 'one-line'] } }))!;
    expect(result.noticed).toBe(0);
    expect(result.moments[0]!.otherMarks).toMatchObject([
      { segment: 'one-to', signal: { kind: 'reassurance' } },
      { segment: 'one-line', signal: undefined },
    ]);
  });

  it('suggests something better only when there was something better', () => {
    const sound = gradeAttempt(scenario, attempt())!;
    expect(sound.moments[0]!.better).toBeUndefined();

    const unsafe = gradeAttempt(
      scenario,
      attempt({
        route: ['first', 'second'],
        answers: { first: { decision: 'click' }, second: { decision: 'tell' } },
      }),
    )!;
    expect(unsafe.moments[0]!.better).toBe('Report it');
  });

  it('points out the check that would have settled it, unless it was made', () => {
    const missed = gradeAttempt(scenario, attempt({ checks: { first: ['ask'] } }))!;
    expect(missed.moments[0]!.decisiveCheckMissed?.id).toBe('lookup');

    const made = gradeAttempt(scenario, attempt({ checks: { first: ['lookup'] } }))!;
    expect(made.moments[0]!.decisiveCheckMissed).toBeUndefined();
    expect(made.moments[0]!.checksMade).toHaveLength(1);
  });

  it('tells an ending differently to somebody who took a worse route to it', () => {
    const recovered = gradeAttempt(
      scenario,
      attempt({
        route: ['first', 'second'],
        answers: { first: { decision: 'click' }, second: { decision: 'tell' } },
      }),
    )!;
    expect(recovered.ending).toMatchObject({ tone: 'mixed', title: 'Contained late' });
    expect(gradeAttempt(scenario, attempt())!.ending).toMatchObject({
      tone: 'good',
      title: 'Contained',
    });
  });

  it('treats a step without warning signs as genuine', () => {
    const result = gradeAttempt(
      scenario,
      attempt({
        route: ['first', 'second'],
        answers: { first: { decision: 'click' }, second: { decision: 'hide' } },
      }),
    )!;
    expect(result.moments.map((moment) => moment.genuine)).toEqual([false, true]);
    expect(result.ending.tone).toBe('bad');
  });

  it('gives up on an attempt that no longer matches the exercise', () => {
    expect(gradeAttempt(scenario, attempt({ route: ['gone'] }))).toBeUndefined();
    expect(gradeAttempt(scenario, attempt({ route: ['constructor'] }))).toBeUndefined();
    expect(gradeAttempt(scenario, attempt({ answers: {} }))).toBeUndefined();
    expect(
      gradeAttempt(scenario, attempt({ answers: { first: { decision: 'gone' } } })),
    ).toBeUndefined();
  });
});

describe('grading an inbox', () => {
  const triage = (answers: Record<string, Triage>) =>
    gradeAttempt(
      inbox,
      attempt({
        exerciseId: inbox.id,
        route: Object.keys(answers),
        answers: Object.fromEntries(
          Object.entries(answers).map(([id, decision]) => [id, { decision }]),
        ),
      }),
    )!;

  it('is good when genuine and suspicious messages are told apart', () => {
    const result = triage({ g1: 'act', g2: 'act', s1: 'report', s2: 'report' });
    expect(result).toMatchObject({ sound: 4, overall: 'sound', ending: { tone: 'good' } });
  });

  it('is bad when a suspicious message is acted on, however well the rest went', () => {
    const one = triage({ g1: 'act', g2: 'act', s1: 'act', s2: 'report' });
    expect(one.ending).toMatchObject({ tone: 'bad', title: 'One suspicious message got through' });
    const two = triage({ g1: 'act', s1: 'act', s2: 'act' });
    expect(two.ending.title).toMatch(/^2 suspicious messages/);
  });

  it('is mixed when any genuine message was held up, and says how many', () => {
    const all = triage({ g1: 'report', g2: 'report', s1: 'report', s2: 'report' });
    expect(all.ending).toMatchObject({ tone: 'mixed' });
    expect(all.ending.title).toMatch(/2 genuine messages were held up/);
    expect(all.moments[0]!.better).toBe('Treat as genuine');

    const one = triage({ g1: 'report', g2: 'act', s1: 'report', s2: 'report' });
    expect(one.ending.tone).toBe('mixed');
    expect(one.ending.title).toMatch(/one genuine message was held up/);
  });
});
