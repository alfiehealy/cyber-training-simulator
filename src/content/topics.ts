export const topics = {
  messages: {
    name: 'Suspicious messages',
    blurb: 'Email, texts and QR codes that ask you to click, scan or sign in.',
  },
  fraud: {
    name: 'Impersonation and fraud',
    blurb: 'People pretending to be a supplier, a colleague or your managing director.',
  },
  access: {
    name: 'Accounts and sign-in',
    blurb: 'Passwords, approval prompts and the permissions you grant to apps.',
  },
  information: {
    name: 'Handling information',
    blurb: 'Sharing personal data, and what goes into an AI tool.',
  },
  places: {
    name: 'Premises and travel',
    blurb: 'Doors, visitors, hotel Wi-Fi and lost laptops.',
  },
} as const;

export type TopicId = keyof typeof topics;

export const topicIds = Object.keys(topics) as TopicId[];
