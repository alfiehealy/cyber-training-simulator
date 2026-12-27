import { text } from '../build';
import type { Scenario } from '../types';

export const leftOnTheTrain: Scenario = {
  kind: 'scenario',
  id: 'left-on-the-train',
  title: 'Left on the 17.42',
  summary: 'Your bag is still on the train, and the train is on its way to Hull.',
  topic: 'places',
  level: 'foundation',
  minutes: 3,
  focus: ['premises'],
  briefing:
    'You are walking home from the station after a long day on site when you notice that your shoulder feels rather light.',
  start: 'platform',
  steps: {
    platform: {
      at: '18:25',
      situation: 'You stop on the pavement and go through it in your head.',
      surface: {
        type: 'scene',
        place: 'The 17.42 to Hull, coach C',
        plan: 'train',
        observations: [
          text('laptop', 'Your work laptop, which you shut without signing out'),
          text('list', 'A printed list of tenants for tomorrow’s visits'),
          text('note', 'A notebook, with the site alarm code written inside the cover'),
          text('train', 'The train left your station eleven minutes ago'),
          text('phone', 'You still have your phone'),
        ],
      },
      signals: [
        {
          segment: 'laptop',
          kind: 'warning',
          cue: 'exposure',
          title: 'The laptop is protected, up to a point',
          why: 'An encrypted laptop is hard to read once it has locked. The service desk can lock and wipe it remotely, but only once they know.',
        },
        {
          segment: 'list',
          kind: 'warning',
          cue: 'exposure',
          title: 'Paper has no password',
          why: 'It is easy to think only of the laptop. Names and addresses on paper can be read by whoever picks up the bag.',
        },
        {
          segment: 'note',
          kind: 'warning',
          cue: 'exposure',
          title: 'An alarm code, next to the address it belongs to',
          why: 'This one needs changing tonight. It is the easiest thing in the bag to use.',
        },
      ],
      question: 'What is your first call?',
      decisions: [
        {
          id: 'desk',
          label: 'The service desk, and then the train company',
          quality: 'sound',
          outcome: 'Aisha answers on the third ring and starts locking the laptop while you talk.',
          feedback:
            'If the bag turns up, nothing has been lost by reporting it. If it does not, those minutes were the ones that counted.',
          next: { step: 'report' },
        },
        {
          id: 'train',
          label: 'The train company, in case they can hold the bag at Hull',
          quality: 'partial',
          outcome:
            'You wait on hold for 25 minutes and leave a description. Then you ring the service desk.',
          feedback:
            'Trying to get it back makes sense, but it can happen second. The laptop could have been locked before you had finished listening to the hold music.',
          next: { step: 'report' },
        },
        {
          id: 'wait',
          label: 'Nobody yet. It will probably be in lost property in the morning',
          quality: 'unsafe',
          outcome:
            'It is not there in the morning. At 08:50 you ring the service desk, who ask when you last had it.',
          feedback:
            'It is an easy decision to understand, as nobody wants to report something that might sort itself out. It gave whoever had the bag a fourteen-hour start.',
          next: { step: 'report' },
        },
      ],
    },
    report: {
      at: 'On the phone',
      situation: 'Aisha is filling in the incident form as you speak.',
      surface: {
        type: 'call',
        direction: 'outgoing',
        caller: text('caller', 'Merrow Hale service desk', 'Saved contact'),
        number: text('number', '0113 496 0440'),
        lines: [
          {
            speaker: 'them',
            said: text(
              'locked',
              'Right, I’ve blocked your account and sent the lock. It’ll wipe itself next time it goes online.',
            ),
          },
          {
            speaker: 'them',
            said: text('blame', 'This happens about once a month, so please don’t worry.'),
          },
          { speaker: 'them', said: text('else', 'Was there anything else in the bag?') },
        ],
      },
      signals: [
        {
          segment: 'else',
          kind: 'reassurance',
          cue: 'process',
          title: 'The question that matters most',
          why: 'The laptop is already dealt with. She can only act on the rest if you tell her about it.',
        },
        {
          segment: 'blame',
          kind: 'reassurance',
          cue: 'context',
          title: 'She is not looking for someone to blame',
          why: 'A good reporting process makes it easy to be honest. If yours does not feel like that, it is worth saying so.',
        },
      ],
      question: 'What do you tell her?',
      decisions: [
        {
          id: 'all',
          label: 'Everything, including the tenant list and the alarm code',
          quality: 'sound',
          outcome:
            'She has the alarm code changed within the hour and passes the list to Siân, the data protection officer.',
          feedback:
            'The alarm code was the most urgent item in the bag, and nobody would have thought to ask about it.',
          next: { step: 'found' },
        },
        {
          id: 'some',
          label: 'About the tenant list. You can change the alarm code yourself tomorrow',
          quality: 'partial',
          outcome:
            'Siân starts work on the list. The alarm code stays the same overnight, which nobody else realises.',
          feedback:
            'Admitting to the list was the harder part. Writing the code down was a small mistake, while leaving it active overnight without telling anyone was a bigger one.',
          next: { step: 'found' },
        },
        {
          id: 'nothing',
          label: 'That it was mainly the laptop, and when you last had it',
          quality: 'unsafe',
          outcome:
            'She does not ask again, and closes the form as a lost device with no personal data involved. That is now the official record.',
          feedback:
            'A printed list of tenants is personal data in the same way that a spreadsheet is. The record is now wrong, and that will be harder to put right later.',
          next: { step: 'found' },
        },
      ],
    },
    found: {
      at: 'Next day, 12:15',
      situation:
        'The day after you lost the bag, a text message arrives. You have been hoping for this one.',
      surface: {
        type: 'chat',
        app: 'Messages',
        contact: text('number', '07700 900742', 'Not in your contacts'),
        messages: [
          {
            from: 'them',
            author: '07700 900742',
            at: '12:14',
            body: [
              [
                text(
                  'found',
                  'Hi, Hull station lost property. We have a grey bag with a laptop, handed in last night.',
                ),
              ],
              [
                text(
                  'pin',
                  'To confirm that it’s yours, please reply with the PIN so we can check it opens.',
                ),
                text('fee', 'There’s a £10 storage fee if it isn’t claimed today.'),
              ],
            ],
          },
        ],
      },
      signals: [
        {
          segment: 'pin',
          kind: 'warning',
          cue: 'request',
          title: 'They want the PIN',
          why: 'Lost property can check that it is yours from a description or an asset number. Whoever needs the PIN is trying to get in.',
        },
        {
          segment: 'number',
          kind: 'warning',
          cue: 'sender',
          title: 'A personal mobile number',
          why: 'Your own number may have been inside the notebook. Having it does not mean that they are the railway.',
        },
        {
          segment: 'fee',
          kind: 'warning',
          cue: 'pressure',
          title: 'A small deadline',
          why: 'Ten pounds is not enough to worry about, but it is enough to make you reply before you think.',
        },
      ],
      checks: [
        {
          id: 'station',
          label: 'Find lost property on the train company’s website',
          finding:
            'Lost property is handled through an online form and one phone number. “We will never ask you for a password or PIN.”',
          decisive: true,
        },
      ],
      question: 'How do you reply?',
      decisions: [
        {
          id: 'ring',
          label: 'Ring lost property and the service desk instead',
          quality: 'sound',
          outcome:
            'Lost property has no such bag. The service desk now knows that somebody has yours, and what they are after.',
          feedback:
            'The text was useful evidence. It told the service desk that the bag had been taken, and that the laptop had not been opened.',
          next: { ending: 'closed' },
        },
        {
          id: 'pin',
          label: 'Send the PIN, as the laptop has been locked anyway',
          quality: 'unsafe',
          outcome:
            'There is no reply. The service desk sees four attempts to sign in to your account.',
          feedback:
            'The remote lock may only work once the laptop is online. Until then, the PIN is the thing protecting it, and people often use the same PIN elsewhere.',
          next: { ending: 'opened' },
        },
        {
          id: 'describe',
          label: 'Describe the bag instead and ask where you can collect it',
          quality: 'partial',
          outcome:
            'They ask for the PIN twice more, and then for the £10. You stop replying and ring the service desk.',
          feedback:
            'The PIN stayed with you, which is what mattered most. Any reply still tells them that they have the right person.',
          next: { ending: 'closed' },
        },
      ],
    },
  },
  endings: {
    closed: {
      variants: [
        {
          after: ['report/nothing'],
          tone: 'mixed',
          title: 'The laptop stayed shut, and the paper was never mentioned',
          summary:
            'Nobody opened the laptop. A list of tenants and a working alarm code were in the same bag, and Aisha still does not know about either.',
        },
        {
          after: ['report/some'],
          tone: 'mixed',
          title: 'The laptop stayed shut, but the alarm code still worked',
          summary:
            'Nobody opened the laptop, and Siân dealt with the list. For a night, whoever had the bag could also have walked into one of your sites, and only you knew.',
        },
        {
          after: ['platform/wait'],
          tone: 'mixed',
          title: 'The laptop stayed shut, more by luck than speed',
          summary:
            'You told Aisha everything, fourteen hours after you lost the bag. Until then nobody could lock the laptop, change the alarm code or warn a tenant.',
        },
      ],
      tone: 'good',
      title: 'The bag was gone, but the laptop stayed shut',
      summary:
        'You never saw the bag again, and the laptop could not be opened. The tenant list and the notebook are still out there, which is why it matters what you told Aisha.',
    },
    opened: {
      tone: 'bad',
      title: 'The lost laptop was the smaller problem',
      summary:
        'The PIN opened the laptop before it next went online, so the remote wipe never reached it.',
    },
  },
  takeaways: [
    'Report a lost device straight away, even if you expect to get it back.',
    'Mention everything that was in the bag, including paper and notebooks.',
    'Nobody returning your property needs your PIN or password.',
    'Do not write alarm codes or passwords next to the thing they open.',
  ],
};
