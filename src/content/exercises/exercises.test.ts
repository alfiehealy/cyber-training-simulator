import { describe, expect, it } from 'vitest';
import type { Scenario, Signal, Surface } from '../types';
import { gradeAttempt } from '../../engine/grading';
import { startSession } from '../../engine/session';
import { segments } from '../segments';
import { exercises } from './index';

const startedAt = '2026-03-01T09:00:00.000Z';
const scenarios = exercises.filter((exercise) => exercise.kind === 'scenario');
const inboxes = exercises.filter((exercise) => exercise.kind === 'inbox');

function expectSignalsToResolve(surface: Surface, signals: Signal[], where: string) {
  const ids = segments(surface).map(({ id }) => id);
  expect(new Set(ids).size, `${where} repeats a segment id`).toBe(ids.length);
  for (const signal of signals) {
    expect(ids, `${where} has a signal on a missing segment`).toContain(signal.segment);
  }
  const targets = signals.map((signal) => signal.segment);
  expect(new Set(targets).size, `${where} has two signals on one segment`).toBe(targets.length);
}

interface Path {
  steps: string[];
  decisions: string[];
  ending: string;
}

/** Every way through a scenario. */
function paths(scenario: Scenario, from = scenario.start, before: Path['steps'] = []): Path[] {
  expect(before, `${scenario.id} loops back to ${from}`).not.toContain(from);
  const step = scenario.steps[from];
  if (!step) throw new Error(`${scenario.id} leads to a missing step "${from}"`);
  return step.decisions.flatMap(({ id, next }) => {
    const rest: Path[] =
      'ending' in next
        ? [{ steps: [], decisions: [], ending: next.ending }]
        : paths(scenario, next.step, [...before, from]);
    return rest.map((path) => ({
      steps: [from, ...path.steps],
      decisions: [id, ...path.decisions],
      ending: path.ending,
    }));
  });
}

function play(scenario: Scenario, { steps, decisions }: Path) {
  return gradeAttempt(scenario, {
    ...startSession(scenario, 'played', startedAt),
    completedAt: startedAt,
    route: steps,
    answers: Object.fromEntries(steps.map((step, i) => [step, { decision: decisions[i]! }])),
  })!;
}

it('gives every exercise a unique id', () => {
  const ids = exercises.map((exercise) => exercise.id);
  expect(new Set(ids).size).toBe(ids.length);
});

describe.each(scenarios.map((scenario) => [scenario.id, scenario] as const))(
  '%s',
  (_, scenario) => {
    it('can always be finished, and has no unused steps or endings', () => {
      const visited = new Set(paths(scenario).flatMap(({ steps, ending }) => [...steps, ending]));
      const written = [...Object.keys(scenario.steps), ...Object.keys(scenario.endings)];
      expect([...visited].sort()).toEqual(written.sort());
    });

    it('never tells somebody who made an unsafe decision that it all went well', () => {
      for (const path of paths(scenario)) {
        const { overall, ending } = play(scenario, path);
        const route = path.steps.map((step, i) => `${step}/${path.decisions[i]}`).join(', ');
        if (overall === 'unsafe') expect(ending.tone, route).not.toBe('good');
      }
    });

    it('uses every version of its endings', () => {
      const told = new Set(paths(scenario).map((path) => play(scenario, path).ending.title));
      const written = Object.values(scenario.endings).flatMap((ending) => [
        ending.title,
        ...(ending.variants ?? []).map((variant) => variant.title),
      ]);
      expect([...told].sort()).toEqual(written.sort());
    });

    it('points every signal at something on screen', () => {
      for (const [id, step] of Object.entries(scenario.steps)) {
        expectSignalsToResolve(step.surface, step.signals, `${scenario.id}/${id}`);
      }
    });

    it('offers exactly one sound decision at each step', () => {
      for (const [id, step] of Object.entries(scenario.steps)) {
        const sound = step.decisions.filter((decision) => decision.quality === 'sound');
        expect(sound, `${scenario.id}/${id}`).toHaveLength(1);
        expect(step.decisions.length, `${scenario.id}/${id}`).toBeGreaterThan(1);
      }
    });
  },
);

describe.each(inboxes.map((inbox) => [inbox.id, inbox] as const))('%s', (_, inbox) => {
  it('points every signal at something on screen', () => {
    for (const message of inbox.messages) {
      expectSignalsToResolve(message.surface, message.signals, message.id);
    }
  });

  it('has more messages than one attempt uses', () => {
    const genuine = inbox.messages.filter((message) => message.genuine).length;
    expect(genuine).toBeGreaterThan(inbox.draw.genuine);
    expect(inbox.messages.length - genuine).toBeGreaterThan(inbox.draw.suspicious);
  });

  it('lists messages newest first', () => {
    const minutes = inbox.messages.map(({ surface }) => {
      const [, day, hours, mins] = /^(\w+) (\d\d):(\d\d)$/.exec(surface.sentAt.text)!;
      return (day === 'Monday' ? 1440 : 0) + Number(hours) * 60 + Number(mins);
    });
    expect(minutes).toEqual([...minutes].sort((a, b) => b - a));
  });

  it('does not let the place of a message in the list give the answer away', () => {
    const draws = Array.from({ length: 300 }, (_, i) =>
      startSession(inbox, `draw-${i}`, startedAt).route.map(
        (id) => inbox.messages.find((message) => message.id === id)!.genuine,
      ),
    );
    for (let place = 0; place < draws[0]!.length; place++) {
      const share = draws.filter((draw) => draw[place]).length / draws.length;
      expect(share, `place ${place + 1}`).toBeGreaterThan(0.2);
      expect(share, `place ${place + 1}`).toBeLessThan(0.8);
    }
  });

  it('marks warnings only on messages that are not genuine', () => {
    for (const message of inbox.messages) {
      const warned = message.signals.some((signal) => signal.kind === 'warning');
      expect(warned, message.id).toBe(!message.genuine);
    }
  });
});

it('does not let the length of an option give the answer away', () => {
  const steps = scenarios.flatMap((scenario) => Object.values(scenario.steps));
  const soundIsLongest = steps.filter((step) => {
    const [longest] = [...step.decisions].sort((a, b) => b.label.length - a.label.length);
    return longest?.quality === 'sound';
  });
  const share = soundIsLongest.length / steps.length;
  // With three or so options, chance alone would give about a third.
  expect(share).toBeGreaterThan(0.2);
  expect(share).toBeLessThan(0.4);
});

it('does not explain itself more in the wrong options than in the sound ones', () => {
  const decisions = scenarios.flatMap((scenario) =>
    Object.values(scenario.steps).flatMap((step) => step.decisions),
  );
  const explained = (sound: boolean) => {
    const group = decisions.filter(({ quality }) => (quality === 'sound') === sound);
    return group.filter(({ label }) => /[.?!] /.test(label)).length / group.length;
  };
  expect(Math.abs(explained(true) - explained(false))).toBeLessThan(0.08);
});

it('uses only reserved domains and phone numbers', () => {
  const content = JSON.stringify(exercises);
  const domains = content.match(/(?:@|https:\/\/)[a-z0-9-]+(?:\.[a-z0-9-]+)+/g) ?? [];
  expect(domains.filter((domain) => !domain.endsWith('.example'))).toEqual([]);

  // Ofcom ranges set aside for drama: Leeds, London, no fixed area, and mobiles.
  const reserved = /^(0113 496 0|020 7946 0|01632 960 ?|(\+44 7700|07700) 900)/;
  const numbers = content.match(/(?:\+44 |\b0)\d{2,4} \d{3,4} ?\d{3,4}/g) ?? [];
  expect(numbers.length).toBeGreaterThan(20);
  expect(numbers.filter((number) => !reserved.test(number))).toEqual([]);
});
