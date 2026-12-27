import { afterEach, describe, expect, it, vi } from 'vitest';
import { exercises } from '../content/exercises';
import { gradeAll, latestByExercise } from '../engine/insights';
import { startSession } from '../engine/session';
import { statusOf } from '../engine/status';
import { attempt, scenario } from '../test/fixtures';
import { buildDemoState } from './demo';
import { reducer } from './reducer';
import { initialState } from './schema';
import { load, parseTrainingState, save } from './storage';

afterEach(() => vi.restoreAllMocks());

const KEY = 'second-look:training';
const saved = { ...initialState, attempts: [attempt()] };

describe('storage', () => {
  it('starts empty and gives back what was saved', () => {
    expect(load()).toEqual({ state: initialState, status: 'ok' });
    expect(save(saved)).toBe(true);
    expect(load()).toEqual({ state: saved, status: 'ok' });
  });

  it.each([
    ['text that is not JSON', '{'],
    ['another version', JSON.stringify({ ...saved, version: 2 })],
    ['missing parts', JSON.stringify({ version: 1 })],
    ['the wrong types', JSON.stringify({ ...saved, attempts: [{ id: 4 }] })],
  ])('sets aside %s instead of overwriting it', (_, stored) => {
    localStorage.setItem(KEY, stored);
    expect(load()).toEqual({ state: initialState, status: 'recovered' });
    expect(localStorage.getItem(`${KEY}:unreadable`)).toBe(stored);
  });

  it('carries on when the browser refuses to store anything', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Denied', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError');
    });
    expect(load().status).toBe('unavailable');
    expect(save(saved)).toBe(false);
  });

  it('drops anything in a backup that is not part of the record', () => {
    const parsed = parseTrainingState(JSON.stringify({ ...saved, extra: '<script>' }));
    expect(parsed).toEqual(saved);
  });
});

describe('the reducer', () => {
  const session = startSession(scenario, 'attempt-1', '2026-03-01T09:00:00.000Z');

  it('moves a finished session into the record', () => {
    const started = reducer(initialState, { type: 'session', session });
    expect(started.sessions[scenario.id]).toEqual(session);

    const finished = reducer(started, { type: 'complete', attempt: attempt() });
    expect(finished.sessions).toEqual({});
    expect(finished.attempts).toHaveLength(1);
  });

  it('does not record the same attempt twice', () => {
    expect(reducer(saved, { type: 'complete', attempt: attempt() })).toBe(saved);
  });

  it('keeps the name and display settings when progress is reset', () => {
    const profile = { name: 'Sam', focus: 'people', welcomed: true } as const;
    const preferences = { theme: 'dark', textSize: 'large' } as const;
    const state = { ...saved, profile, preferences, sessions: { [scenario.id]: session } };
    expect(reducer(state, { type: 'reset-progress' })).toEqual({
      ...initialState,
      profile,
      preferences,
    });
  });
});

describe('the sample data', () => {
  const now = new Date('2026-06-15T12:00:00.000Z');
  const demo = buildDemoState(now);
  const graded = gradeAll(exercises, demo.attempts);

  it('still matches the current exercises', () => {
    expect(graded).toHaveLength(demo.attempts.length);
    expect(parseTrainingState(JSON.stringify(demo))).toEqual(demo);
  });

  it('only marks things that are on the screen', () => {
    for (const { attempt: played, result } of graded) {
      const marks = Object.values(played.marks).flat().length;
      const accounted = result.moments.flatMap((moment) => [
        ...moment.noticed,
        ...moment.otherMarks.filter(({ signal }) => signal),
      ]);
      expect(accounted, played.id).toHaveLength(marks);
    }
  });

  it('shows every state an exercise can be in', () => {
    const latest = latestByExercise(graded);
    const statuses = exercises.map((exercise) => statusOf(exercise, demo.sessions, latest, now));
    expect(new Set(statuses)).toEqual(new Set(['new', 'started', 'due', 'done']));
  });

  it('is dated in the past', () => {
    for (const { completedAt } of demo.attempts) expect(new Date(completedAt) < now).toBe(true);
  });
});
