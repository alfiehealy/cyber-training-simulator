import { describe, expect, it } from 'vitest';
import type { Scenario, Signal, Surface } from '../types';
import { segments } from '../segments';
import { exercises } from './index';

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

function paths(scenario: Scenario, from = scenario.start, seen: string[] = []): string[][] {
  expect(seen, `${scenario.id} loops back to ${from}`).not.toContain(from);
  const step = scenario.steps[from];
  if (!step) throw new Error(`${scenario.id} leads to a missing step "${from}"`);
  return step.decisions.flatMap(({ next }) =>
    'ending' in next ? [[...seen, from, next.ending]] : paths(scenario, next.step, [...seen, from]),
  );
}

it('gives every exercise a unique id', () => {
  const ids = exercises.map((exercise) => exercise.id);
  expect(new Set(ids).size).toBe(ids.length);
});

describe.each(scenarios.map((scenario) => [scenario.id, scenario] as const))(
  '%s',
  (_, scenario) => {
    it('can always be finished, and has no unused steps or endings', () => {
      const visited = new Set(paths(scenario).flat());
      const written = [...Object.keys(scenario.steps), ...Object.keys(scenario.endings)];
      expect([...visited].sort()).toEqual(written.sort());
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
