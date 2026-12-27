import { text } from '../build';
import type { Scenario } from '../types';

export const lateNightPrompts: Scenario = {
  kind: 'scenario',
  id: 'late-night-prompts',
  title: 'Approve sign-in?',
  summary: 'Your phone keeps asking you to approve a sign-in, and it is nearly eleven at night.',
  topic: 'access',
  level: 'intermediate',
  minutes: 4,
  focus: ['everyone'],
  briefing:
    'It is a Wednesday evening and you are at home in Leeds. Your laptop has been shut since half past five.',
  start: 'prompts',
  steps: {
    prompts: {
      at: '22:41',
      situation:
        'Your phone has buzzed three times in four minutes. You have not signed in to anything.',
      surface: {
        type: 'phone',
        time: '22:41',
        date: 'Wednesday 18 March',
        notifications: [
          {
            app: 'Authenticator',
            at: '22:41',
            title: text('third', 'Approve sign-in to Postroom?'),
            body: [
              text('place', 'Near Leicester, Windows computer'),
              text('question', 'Tap Yes if this is you.'),
            ],
          },
          {
            app: 'Authenticator',
            at: '22:39',
            title: text('second', 'Approve sign-in to Postroom?'),
            body: [text('expired2', 'Request expired')],
          },
          {
            app: 'Authenticator',
            at: '22:37',
            title: text('first', 'Approve sign-in to Postroom?'),
            body: [text('expired1', 'Request expired')],
          },
          {
            app: 'Calendar',
            at: '21:00',
            title: text('calendar', 'Tomorrow: Site walkround, 08:30'),
            body: [text('calendarplace', 'Wellington Street, with Dele')],
          },
        ],
      },
      signals: [
        {
          segment: 'third',
          kind: 'warning',
          cue: 'context',
          title: 'A sign-in you did not start',
          why: 'A prompt appears after the correct password has been entered. If it was not you, somebody else has your password.',
        },
        {
          segment: 'place',
          kind: 'warning',
          cue: 'context',
          title: 'Wrong place and wrong device',
          why: 'Locations can be approximate, so this is not proof by itself. Alongside a laptop that has been shut for five hours, it is.',
        },
        {
          segment: 'second',
          kind: 'warning',
          cue: 'pressure',
          title: 'It keeps coming back',
          why: 'Repeated prompts are meant to wear you down until you approve one to make them stop.',
        },
      ],
      question: 'What do you do about the prompts?',
      decisions: [
        {
          id: 'deny',
          label: 'Choose “No, it’s not me”',
          quality: 'sound',
          outcome:
            'The prompt closes and the app logs it as suspicious. Your phone is quiet for a few minutes.',
          feedback:
            'Denying it blocked that attempt and left a record. It does not change the fact that somebody has your password, so there is more to do.',
          next: { step: 'message' },
        },
        {
          id: 'ignore',
          label: 'Turn the phone face down. The requests expire by themselves',
          quality: 'partial',
          outcome:
            'Two more prompts come and go while you brush your teeth. Then a message arrives.',
          feedback:
            'Nothing got in, but nobody knows it is happening either. The attempts will carry on, and one half-asleep tap would be enough.',
          next: { step: 'message' },
        },
        {
          id: 'approve',
          label: 'Approve one so that it settles down, then sort it out in the morning',
          quality: 'unsafe',
          outcome: 'The prompts stop at once. You sleep well.',
          feedback:
            'The prompts stopped because they had worked. Approving one lets that person in as you, with everything you can see and do.',
          next: { step: 'morning' },
        },
      ],
    },
    message: {
      at: '22:49',
      situation: 'Now a text message arrives from a number that is not in your contacts.',
      surface: {
        type: 'chat',
        app: 'Messages',
        contact: text('number', '07700 900418', 'Not in your contacts'),
        messages: [
          {
            from: 'them',
            author: '07700 900418',
            at: '22:48',
            body: [
              [
                text('intro', 'Hi Jordan, it’s Tom Ashworth on the MH service desk.'),
                text('story', 'We’re seeing errors on your account, that’s what the alerts are.'),
              ],
              [
                text(
                  'ask',
                  'Next one will show the number 47. Tap that and approve so we can clear it.',
                ),
                text('hurry', 'Need to do it before the backup runs at 11.'),
              ],
            ],
          },
        ],
      },
      signals: [
        {
          segment: 'number',
          kind: 'warning',
          cue: 'sender',
          title: 'An unknown mobile number',
          why: 'Tom is real and does run the service desk. His name and job are on the company website, so knowing them proves nothing.',
        },
        {
          segment: 'story',
          kind: 'warning',
          cue: 'context',
          title: 'They know about the prompts',
          why: 'Only you and the person causing them could know. The explanation arrives so quickly because they are the same person.',
        },
        {
          segment: 'ask',
          kind: 'warning',
          cue: 'request',
          title: 'Asking you to approve someone else’s sign-in',
          why: 'Number matching is there to stop this. The number belongs on the screen of the person signing in, so nobody else should ever need to send it to you.',
        },
        {
          segment: 'hurry',
          kind: 'warning',
          cue: 'pressure',
          title: 'Eleven minutes to decide',
          why: 'The deadline has a technical reason that you cannot check. That is what makes it useful to them.',
        },
      ],
      checks: [
        {
          id: 'intranet',
          label: 'Find the service desk’s out-of-hours number',
          finding:
            'Service desk, 24 hours: 0113 496 0440. “We will never ask for your password, or ask you to approve a sign-in.”',
          decisive: true,
        },
        {
          id: 'search',
          label: 'Search your messages for the number',
          finding: 'No results. The service desk has never texted you.',
        },
      ],
      question: 'How do you respond to “Tom”?',
      decisions: [
        {
          id: 'desk',
          label: 'Leave it unanswered and ring the out-of-hours number',
          quality: 'sound',
          outcome: 'Someone called Aisha answers and asks you to start from the beginning.',
          feedback:
            'You went to the service desk instead of letting it come to you. If the message had been real, you would have reached the same team.',
          next: { step: 'desk' },
        },
        {
          id: 'prove',
          label: 'Ask him to prove he is Tom before you go any further',
          quality: 'partial',
          outcome:
            'He replies with Tom’s job title, his manager’s name and a staff number you cannot check. It is enough to make you doubt yourself, so you ring the desk.',
          feedback:
            'It feels firm, but it lets them choose the proof. Most of what they would offer is public, so make the check yourself.',
          next: { step: 'desk' },
        },
        {
          id: 'approve',
          label: 'Tap 47. It is the service desk and there are only minutes left',
          quality: 'unsafe',
          outcome: 'The app says “Approved”. He thanks you and says goodnight.',
          feedback:
            'The number made it feel like a security step. You matched it to a sign-in on their screen, not yours.',
          next: { step: 'morning' },
        },
      ],
    },
    desk: {
      at: '22:58',
      situation: 'You are through to the out-of-hours service desk.',
      surface: {
        type: 'call',
        direction: 'outgoing',
        caller: text('caller', 'Merrow Hale service desk', 'Number taken from the intranet'),
        number: text('number', '0113 496 0440'),
        lines: [
          {
            speaker: 'them',
            said: text(
              'diagnosis',
              'Those prompts only appear once the right password has gone in, so I’d treat yours as known.',
            ),
          },
          {
            speaker: 'them',
            said: text(
              'signout',
              'I’ve signed you out everywhere. I won’t need your password for any of this.',
            ),
          },
          {
            speaker: 'them',
            said: text('reuse', 'Do you use that password for anything else?'),
          },
          {
            speaker: 'me',
            said: text(
              'admit',
              'Something like it, for a shopping account. That site had a breach last year.',
            ),
          },
        ],
      },
      signals: [
        {
          segment: 'number',
          kind: 'reassurance',
          cue: 'sender',
          title: 'You rang them, on a published number',
          why: 'This is why it is safe to have the conversation at all.',
        },
        {
          segment: 'signout',
          kind: 'reassurance',
          cue: 'request',
          title: 'She does not want your password',
          why: 'A real service desk can reset and sign you out without it. Anyone who needs it from you is not the service desk.',
        },
        {
          segment: 'admit',
          kind: 'neutral',
          cue: 'context',
          title: 'Probably how they got in',
          why: 'Passwords from old breaches are tried against work accounts automatically, along with obvious variations. This is why each one should be different.',
        },
      ],
      question: 'Aisha asks you to set a new password. How do you go about it?',
      decisions: [
        {
          id: 'now',
          label: 'Let Keyring generate one now, and change the shopping account too',
          quality: 'sound',
          outcome: 'It takes five minutes. The next prompt never comes.',
          feedback:
            'A generated password has nothing in common with the old one, and you never have to remember it. Changing the other account closes the way they got in.',
          next: { ending: 'secured' },
        },
        {
          id: 'variation',
          label: 'Change the ending of your current one so that you will remember it tonight',
          quality: 'partial',
          outcome: 'You are back in within a minute. The prompts start again on Friday evening.',
          feedback:
            'Small changes to a known password are the first thing that gets tried. Use the password manager, or three random words if you need something memorable.',
          next: { ending: 'returned' },
        },
        {
          id: 'tomorrow',
          label: 'Leave it until the morning, now that you have been signed out everywhere',
          quality: 'partial',
          outcome:
            'Aisha locks the account overnight to be safe. You cannot reach your calendar for the 08:30 walkround.',
          feedback:
            'Signing out ends the current session, but the old password still works. It needed changing before you put the phone down.',
          next: { ending: 'returned' },
        },
      ],
    },
    morning: {
      at: '08:12',
      situation:
        'On Thursday morning you notice that your sent items contain messages you did not write. The latest went to eleven suppliers.',
      surface: {
        type: 'email',
        from: text('from', 'Jordan Ellis', 'jordan.ellis@merrowhale.example'),
        to: text('to', '11 supplier contacts'),
        sentAt: text('sent', 'Thursday 02:14'),
        subject: text('subject', 'Updated remittance process'),
        body: [
          [text('greeting', 'Dear supplier,')],
          [
            text(
              'body',
              'Please review our updated remittance process and confirm your account details by replying to this message.',
            ),
          ],
          [text('signature', 'Jordan Ellis, Operations coordinator')],
        ],
      },
      signals: [
        {
          segment: 'from',
          kind: 'warning',
          cue: 'sender',
          title: 'It really is your account',
          why: 'Your suppliers would see a genuine address, a genuine name and no external banner.',
        },
        {
          segment: 'sent',
          kind: 'warning',
          cue: 'context',
          title: 'Sent while you were asleep',
          why: 'They had more than three hours in your account before this went out.',
        },
      ],
      question: 'What do you do now?',
      decisions: [
        {
          id: 'desk',
          label: 'Ring the service desk and mention last night’s prompt',
          quality: 'sound',
          outcome:
            'They sign the intruder out, reset the account and draft a message to the eleven suppliers for you to send.',
          feedback:
            'Mentioning the prompt saved them an hour of working out how it happened. Owning up early is always the cheaper option.',
          next: { ending: 'late-recovery' },
        },
        {
          id: 'suppliers',
          label: 'Email the eleven suppliers yourself and ask them to ignore it',
          quality: 'partial',
          outcome:
            'Whoever is in your account reads your message, deletes the replies and writes again. The service desk hears about it from a supplier.',
          feedback:
            'The suppliers did need to know, but the account was not yours to send from yet. Get it back first.',
          next: { ending: 'exposed' },
        },
        {
          id: 'delete',
          label: 'Change your password and delete the messages before anybody asks',
          quality: 'unsafe',
          outcome:
            'Two suppliers have already replied with their bank details. Nobody is looking for them.',
          feedback:
            'Deleting the messages removed the evidence and left eleven suppliers exposed. A mistake that is reported is recoverable, while a hidden one tends to grow.',
          next: { ending: 'exposed' },
        },
      ],
    },
  },
  endings: {
    secured: {
      tone: 'good',
      title: 'Locked out before they got in',
      summary:
        'The password was known, but it never got them any further. Both accounts now have passwords that are used nowhere else.',
    },
    returned: {
      tone: 'mixed',
      title: 'Safe for tonight, but unfinished',
      summary:
        'Nobody got in. The password they had was still useful to them for longer than it needed to be.',
    },
    'late-recovery': {
      tone: 'mixed',
      title: 'Nine hours in your account',
      summary:
        'The intruder read your email and wrote to eleven suppliers. A quick, honest report meant that none of them lost money.',
    },
    exposed: {
      tone: 'bad',
      title: 'Your suppliers paid for it',
      summary:
        'Two suppliers sent bank details to someone they believed was you. It took a week to work out who had been affected.',
    },
  },
  takeaways: [
    'Never approve a sign-in that you did not start, however many times it asks.',
    'An unexpected prompt means your password is known, so change it and report it.',
    'The service desk will not ask for your password, a code or an approval.',
    'Give every account its own password and let a password manager remember them.',
  ],
};
