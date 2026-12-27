import * as z from 'zod/mini';

// Zod's compiled parsers need eval, which the content security policy does not allow.
z.config({ jitless: true });

const text = z.string().check(z.minLength(1));

const answer = z.object({
  decision: z.string(),
  confidence: z.optional(z.enum(['unsure', 'fairly', 'certain'])),
});

const session = z.object({
  id: text,
  exerciseId: text,
  startedAt: z.iso.datetime(),
  route: z.array(z.string()).check(z.minLength(1)),
  current: z.string(),
  marks: z.record(z.string(), z.array(z.string())),
  checks: z.record(z.string(), z.array(z.string())),
  answers: z.record(z.string(), answer),
});

const attempt = z.extend(session, { completedAt: z.iso.datetime() });

const preferences = z.object({
  theme: z.enum(['system', 'light', 'dark']),
  textSize: z.enum(['standard', 'large', 'larger']),
});

export const trainingStateSchema = z.object({
  version: z.literal(1),
  profile: z.object({
    name: z.string().check(z.maxLength(60)),
    focus: z.enum(['everyone', 'finance', 'people', 'premises']),
    welcomed: z.boolean(),
  }),
  preferences,
  /** Unfinished sessions, keyed by exercise. */
  sessions: z.record(z.string(), session),
  attempts: z.array(attempt),
});

export type TrainingState = z.infer<typeof trainingStateSchema>;
export type Preferences = z.infer<typeof preferences>;
export type Profile = TrainingState['profile'];

export const initialState: TrainingState = {
  version: 1,
  profile: { name: '', focus: 'everyone', welcomed: false },
  preferences: { theme: 'system', textSize: 'standard' },
  sessions: {},
  attempts: [],
};
