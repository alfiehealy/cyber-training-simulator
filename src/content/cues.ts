/** Kinds of evidence. Progress is reported by cue, which shows what someone tends to overlook. */
export const cues = {
  sender: {
    name: 'Who it is from',
    advice: 'Open the full address or number and compare it with one you already hold.',
  },
  destination: {
    name: 'Where it leads',
    advice: 'Read the web address itself. Names, logos and padlocks can all be copied.',
  },
  pressure: {
    name: 'Pressure to act',
    advice: 'Treat a deadline as a reason to check, particularly one that arrives without warning.',
  },
  secrecy: {
    name: 'Being kept apart',
    advice: 'Notice when a message removes someone from the conversation or asks for discretion.',
  },
  process: {
    name: 'Skipping the usual process',
    advice: 'If a request goes round the normal steps, use the normal steps to test it.',
  },
  request: {
    name: 'What is being asked for',
    advice: 'Passwords, codes, payment details and personal data each deserve a pause.',
  },
  context: {
    name: 'Details that do not fit',
    advice: 'Compare it with what you know: the time, the person, the job in hand.',
  },
  exposure: {
    name: 'What could be exposed',
    advice: 'Look at everything that would be shared or seen, including the parts off screen.',
  },
} as const;

export type CueId = keyof typeof cues;
