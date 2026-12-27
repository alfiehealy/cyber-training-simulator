import { link, text } from '../content/build';
import type { EmailSurface, Inbox, Scenario } from '../content/types';
import type { Attempt } from '../engine/session';

function email(id: string): EmailSurface {
  return {
    type: 'email',
    from: text(`${id}-from`, 'Sender', `${id}@sender.example`),
    to: text(`${id}-to`, 'You'),
    sentAt: text(`${id}-sent`, 'Today 09:00'),
    subject: text(`${id}-subject`, `Subject ${id}`),
    body: [
      [text(`${id}-line`, 'Please read this.'), link(`${id}-link`, 'Open', 'https://a.example')],
    ],
  };
}

/** Two steps: an unsafe first choice leads to a second chance, a sound one ends the story. */
export const scenario: Scenario = {
  kind: 'scenario',
  id: 'fixture-scenario',
  title: 'A fixture',
  summary: 'Something arrives.',
  topic: 'messages',
  level: 'foundation',
  minutes: 1,
  focus: ['everyone'],
  briefing: 'It is a test.',
  takeaways: ['Check first.'],
  start: 'first',
  steps: {
    first: {
      at: '09:00',
      situation: 'An email arrives.',
      surface: email('one'),
      signals: [
        { segment: 'one-from', kind: 'warning', cue: 'sender', title: 'Sender', why: 'Unknown.' },
        { segment: 'one-link', kind: 'warning', cue: 'destination', title: 'Link', why: 'Odd.' },
        { segment: 'one-to', kind: 'reassurance', cue: 'context', title: 'You', why: 'Expected.' },
      ],
      checks: [
        { id: 'lookup', label: 'Look it up', finding: 'No such sender.', decisive: true },
        { id: 'ask', label: 'Ask around', finding: 'Nobody knows.' },
      ],
      question: 'What do you do?',
      decisions: [
        {
          id: 'report',
          label: 'Report it',
          quality: 'sound',
          outcome: 'It is removed.',
          feedback: 'Good.',
          next: { ending: 'good' },
        },
        {
          id: 'click',
          label: 'Open the link',
          quality: 'unsafe',
          outcome: 'A page opens.',
          feedback: 'Risky.',
          next: { step: 'second' },
        },
      ],
    },
    second: {
      at: '09:05',
      situation: 'A colleague writes.',
      surface: email('two'),
      signals: [],
      question: 'And now?',
      decisions: [
        {
          id: 'tell',
          label: 'Tell the service desk',
          quality: 'sound',
          outcome: 'They help.',
          feedback: 'Better late than never.',
          next: { ending: 'good' },
        },
        {
          id: 'hide',
          label: 'Say nothing',
          quality: 'unsafe',
          outcome: 'It spreads.',
          feedback: 'It gets worse.',
          next: { ending: 'bad' },
        },
      ],
    },
  },
  endings: {
    good: {
      tone: 'good',
      title: 'Contained',
      summary: 'No harm done.',
      variants: [
        {
          after: ['first/click'],
          tone: 'mixed',
          title: 'Contained late',
          summary: 'Just in time.',
        },
      ],
    },
    bad: { tone: 'bad', title: 'Spread', summary: 'It got out.' },
  },
};

export const inbox: Inbox = {
  kind: 'inbox',
  id: 'fixture-inbox',
  title: 'An inbox',
  summary: 'Messages arrive.',
  topic: 'messages',
  level: 'intermediate',
  minutes: 1,
  focus: ['everyone'],
  briefing: 'It is a test.',
  takeaways: ['Check first.'],
  draw: { genuine: 2, suspicious: 2 },
  messages: ['g1', 'g2', 'g3', 's1', 's2', 's3'].map((id) => {
    const genuine = id.startsWith('g');
    return {
      id,
      genuine,
      surface: email(id),
      signals: genuine
        ? []
        : [
            {
              segment: `${id}-from`,
              kind: 'warning' as const,
              cue: 'sender' as const,
              title: 'Sender',
              why: 'Unknown.',
            },
          ],
      verdicts: {
        act: { quality: genuine ? 'sound' : 'unsafe', feedback: 'Acted.' },
        verify: { quality: genuine ? 'sound' : 'partial', feedback: 'Checked.' },
        report: { quality: genuine ? 'partial' : 'sound', feedback: 'Reported.' },
      },
    };
  }),
};

export function attempt(changes: Partial<Attempt> = {}): Attempt {
  return {
    id: 'attempt-1',
    exerciseId: scenario.id,
    startedAt: '2026-03-01T09:00:00.000Z',
    completedAt: '2026-03-01T09:05:00.000Z',
    route: ['first'],
    current: 'first',
    marks: {},
    checks: {},
    answers: { first: { decision: 'report', confidence: 'certain' } },
    ...changes,
  };
}
