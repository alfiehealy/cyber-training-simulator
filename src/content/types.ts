import type { CueId } from './cues';
import type { TopicId } from './topics';

export type Level = 'foundation' | 'intermediate' | 'advanced';
export type Focus = 'everyone' | 'finance' | 'people' | 'premises';

/** The smallest piece of a simulated screen a learner can examine and mark. */
export interface Segment {
  id: string;
  text: string;
  /** What a closer look shows: the address behind a display name, or where a link really goes. */
  reveals?: string;
  style?: 'link' | 'button' | 'strong';
}

/** One paragraph, split into the parts that can be marked separately. */
export type Line = Segment[];

export interface EmailSurface {
  type: 'email';
  from: Segment;
  to: Segment;
  cc?: Segment;
  sentAt: Segment;
  subject: Segment;
  banner?: Segment;
  body: Line[];
  event?: { when: Segment; where: Segment };
  attachments?: Segment[];
  quoted?: { header: string; body: Line[] };
  draft?: boolean;
}

export interface ChatMessage {
  from: 'them' | 'me';
  author: string;
  at: string;
  body?: Line[];
  voiceNote?: { length: Segment; transcript: Segment };
}

export interface ChatSurface {
  type: 'chat';
  app: string;
  contact: Segment;
  presence?: Segment;
  messages: ChatMessage[];
}

export interface CallSurface {
  type: 'call';
  direction: 'incoming' | 'outgoing';
  caller: Segment;
  number: Segment;
  lines: { speaker: 'them' | 'me'; said: Segment }[];
}

export interface BrowserSurface {
  type: 'browser';
  tab: string;
  address: Segment;
  brand: string;
  heading: Segment;
  body: Line[];
  fields?: Segment[];
  action?: Segment;
  footnote?: Segment;
  passwordManager?: Segment;
}

export interface PhoneSurface {
  type: 'phone';
  time: string;
  date: string;
  notifications: { app: string; at: string; title: Segment; body: Segment[] }[];
}

export interface SceneSurface {
  type: 'scene';
  place: string;
  plan:
    | 'entrance'
    | 'reception'
    | 'reception-with-visitor'
    | 'kitchen'
    | 'lounge'
    | 'train'
    | 'car-park';
  observations: Segment[];
}

export interface SheetSurface {
  type: 'sheet';
  file: Segment;
  tabs: Segment[];
  columns: Segment[];
  rows: string[][];
}

export interface AssistantSurface {
  type: 'assistant';
  product: Segment;
  notice?: Segment;
  exchange: { speaker: 'me' | 'assistant' | 'document'; label: string; body: Line[] }[];
}

export interface NoticeSurface {
  type: 'notice';
  place: string;
  operator: Segment;
  heading: Segment;
  details: Segment[];
  sticker: Segment;
  condition: Segment;
}

export type Surface =
  | EmailSurface
  | ChatSurface
  | CallSurface
  | BrowserSurface
  | PhoneSurface
  | SceneSurface
  | SheetSurface
  | AssistantSurface
  | NoticeSurface;

export interface Signal {
  segment: string;
  /**
   * `warning` counts towards what the learner should have noticed, `reassurance` is evidence that
   * something is genuine, and `neutral` answers a mark on something that proves nothing either way.
   */
  kind: 'warning' | 'reassurance' | 'neutral';
  cue: CueId;
  title: string;
  why: string;
}

/** A way of verifying what is on screen before committing to a decision. */
export interface Check {
  id: string;
  label: string;
  finding: string;
  /** Set on the check that would have settled the question on its own. */
  decisive?: boolean;
}

export type Quality = 'sound' | 'partial' | 'unsafe';

export interface Decision {
  id: string;
  label: string;
  quality: Quality;
  /** What happens next, told in the story. */
  outcome: string;
  /** Why the choice was or was not a good one, told in the debrief. */
  feedback: string;
  next: { step: string } | { ending: string };
}

export interface Step {
  at: string;
  situation: string;
  surface: Surface;
  signals: Signal[];
  checks?: Check[];
  question: string;
  decisions: Decision[];
}

interface Outcome {
  tone: 'good' | 'mixed' | 'bad';
  title: string;
  summary: string;
}

export interface Ending extends Outcome {
  /**
   * The same ending as told to somebody who made one of these decisions on the way, each written
   * as `step/decision`. The first match is used.
   */
  variants?: (Outcome & { after: string[] })[];
}

interface ExerciseBase {
  id: string;
  title: string;
  /** One sentence for the library. Must not hint at whether anything is wrong. */
  summary: string;
  topic: TopicId;
  level: Level;
  minutes: number;
  focus: Focus[];
  briefing: string;
  takeaways: string[];
}

export interface Scenario extends ExerciseBase {
  kind: 'scenario';
  start: string;
  steps: Record<string, Step>;
  endings: Record<string, Ending>;
}

export type Triage = 'act' | 'verify' | 'report';

export interface InboxMessage {
  id: string;
  genuine: boolean;
  surface: EmailSurface;
  signals: Signal[];
  verdicts: Record<Triage, { quality: Quality; feedback: string }>;
}

export interface Inbox extends ExerciseBase {
  kind: 'inbox';
  /** Each attempt draws this many messages from the pool, so a replay is not a memory test. */
  draw: { genuine: number; suspicious: number };
  messages: InboxMessage[];
}

export type Exercise = Scenario | Inbox;
