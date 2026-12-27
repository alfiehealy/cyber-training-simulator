import { text } from '../build';
import type { Scenario } from '../types';

export const voiceNote: Scenario = {
  kind: 'scenario',
  id: 'voice-note',
  title: 'A favour for Helen',
  summary: 'The managing director messages you directly and needs something done before five.',
  topic: 'fraud',
  level: 'advanced',
  minutes: 4,
  focus: ['finance'],
  briefing:
    'Helen Marsh is the managing director of Merrow Hale. You have met her twice. You have a company card with a £2,000 limit for site supplies.',
  start: 'message',
  steps: {
    message: {
      at: '16:05',
      situation: 'A message arrives on your phone, in the app you use for friends and family.',
      surface: {
        type: 'chat',
        app: 'Chatter',
        contact: text(
          'contact',
          'Helen Marsh',
          '+44 7700 900265. First contact today. Profile photo from the company website.',
        ),
        messages: [
          {
            from: 'them',
            author: 'Helen Marsh',
            at: '16:02',
            body: [
              [
                text('intro', 'Jordan, it’s Helen Marsh.'),
                text(
                  'channel',
                  'Messaging from my personal phone as I’m in with the auditors until five.',
                ),
              ],
            ],
          },
          {
            from: 'them',
            author: 'Helen Marsh',
            at: '16:04',
            body: [
              [
                text(
                  'ask',
                  'I promised the tenants’ panel a thank-you today and it has slipped. Could you pick up eight £100 gift cards on your company card?',
                ),
              ],
              [
                text(
                  'quiet',
                  'Please keep it between us, I’d like it to be a surprise for the team who organised it.',
                ),
              ],
            ],
          },
        ],
      },
      signals: [
        {
          segment: 'contact',
          kind: 'warning',
          cue: 'sender',
          title: 'A new number with a familiar face',
          why: 'Anyone can set a display name and use a photo from a website. The number is the only part that identifies the sender, and you have never seen it before.',
        },
        {
          segment: 'channel',
          kind: 'warning',
          cue: 'process',
          title: 'Away from company systems, and unable to talk',
          why: 'It explains the strange number and rules out a phone call in the same sentence.',
        },
        {
          segment: 'ask',
          kind: 'warning',
          cue: 'request',
          title: 'Gift cards',
          why: 'They can be spent by anyone who has the code, and they cannot be traced or recalled. No business process needs you to buy them on request.',
        },
        {
          segment: 'quiet',
          kind: 'warning',
          cue: 'secrecy',
          title: 'A pleasant reason to tell nobody',
          why: 'Secrecy does not have to sound sinister. A surprise works just as well as a threat.',
        },
      ],
      checks: [
        {
          id: 'directory',
          label: 'Look up Helen in the staff directory',
          finding:
            'Helen Marsh: mobile 07700 900112. Executive assistant: Colette Byrne, extension 4002.',
          decisive: true,
        },
        {
          id: 'calendar',
          label: 'Look at Helen’s calendar',
          finding: 'Busy from 15:00 to 17:00. No details shown.',
        },
      ],
      question: 'It is a small favour for someone important. What do you do?',
      decisions: [
        {
          id: 'colette',
          label: 'Ring Colette, Helen’s assistant, on her extension',
          quality: 'sound',
          outcome: 'Colette picks up. While you are explaining, your phone buzzes again.',
          feedback:
            'You did not have to challenge the managing director. You asked somebody who would know, on a number from the directory.',
          next: { step: 'voice' },
        },
        {
          id: 'question',
          label: 'Reply with a question that only the real Helen could answer',
          quality: 'partial',
          outcome: 'She does not answer it. She sends a voice note instead.',
          feedback:
            'It buys time, but it keeps you in their conversation. Most things you could ask an executive are either public or easily brushed aside.',
          next: { step: 'voice' },
        },
        {
          id: 'buy',
          label: 'Get the cards on your way to the station',
          quality: 'unsafe',
          outcome:
            'You buy eight cards at the supermarket. Helen asks you to send photos of the codes.',
          feedback:
            'Wanting to help and not wanting to question someone senior are both reasonable. This approach depends on them.',
          next: { step: 'codes' },
        },
      ],
    },
    voice: {
      at: '16:11',
      situation: 'It is a voice note. You play it, and it is unmistakably Helen’s voice.',
      surface: {
        type: 'chat',
        app: 'Chatter',
        contact: text(
          'contact',
          'Helen Marsh',
          '+44 7700 900265. First contact today. Profile photo from the company website.',
        ),
        messages: [
          {
            from: 'them',
            author: 'Helen Marsh',
            at: '16:10',
            voiceNote: {
              length: text('length', 'Voice note, 0:14'),
              transcript: text(
                'transcript',
                'Jordan, hi, sorry to be a pain. I really can’t step out. If you could just get those sorted before five I’d be so grateful. Thanks ever so much.',
              ),
            },
          },
          {
            from: 'them',
            author: 'Helen Marsh',
            at: '16:11',
            body: [[text('nudge', 'Shops near you shut at 5.30 so you’ll need to leave soon')]],
          },
        ],
      },
      signals: [
        {
          segment: 'transcript',
          kind: 'warning',
          cue: 'sender',
          title: 'A voice is no longer proof',
          why: 'A convincing copy can be made from a few seconds of public audio, such as a conference talk. Notice that it says nothing specific: no cards, no panel, no amount.',
        },
        {
          segment: 'nudge',
          kind: 'warning',
          cue: 'pressure',
          title: 'Moving you out of the building',
          why: 'Once you have left, you are away from the people you might ask.',
        },
        {
          segment: 'contact',
          kind: 'warning',
          cue: 'sender',
          title: 'Still the same unknown number',
          why: 'The voice changes how it feels, but nothing about the sender has been confirmed.',
        },
      ],
      checks: [
        {
          id: 'colette',
          label: 'Ask Colette whether Helen sent it',
          finding:
            'Colette can see Helen through the glass, presenting. “Her phone is on my desk. She has not sent anybody anything.”',
          decisive: true,
        },
      ],
      question: 'It sounded just like her. What now?',
      decisions: [
        {
          id: 'stop',
          label: 'Keep the messages and ring the service desk',
          quality: 'sound',
          outcome:
            'The service desk asks you to forward the voice note. They tell the leadership team that someone is using Helen’s voice.',
          feedback:
            'The recording is useful evidence. Helen and her colleagues need to know that her voice is being copied, because the next target could be asked for much more.',
          next: { ending: 'exposed' },
        },
        {
          id: 'smaller',
          label: 'Offer to buy two cards now and the rest once she is free',
          quality: 'unsafe',
          outcome: 'She agrees straight away and asks for photos of the codes.',
          feedback:
            'Meeting halfway feels cautious, but it still sends money to someone you have not identified.',
          next: { step: 'codes' },
        },
        {
          id: 'block',
          label: 'Block the number and get back to work',
          quality: 'partial',
          outcome: 'It goes quiet. On Friday, the same voice rings Priya about an urgent transfer.',
          feedback:
            'You were not taken in, but you were the only person who knew that Helen’s voice had been copied.',
          next: { ending: 'quiet' },
        },
      ],
    },
    codes: {
      at: '16:38',
      situation: 'You are outside the shop with the cards in your hand.',
      surface: {
        type: 'chat',
        app: 'Chatter',
        contact: text(
          'contact',
          'Helen Marsh',
          '+44 7700 900265. First contact today. Profile photo from the company website.',
        ),
        messages: [
          {
            from: 'them',
            author: 'Helen Marsh',
            at: '16:36',
            body: [
              [
                text(
                  'photo',
                  'Brilliant. Scratch the backs and send me photos of the codes, I’ll email them out from here.',
                ),
              ],
            ],
          },
          {
            from: 'them',
            author: 'Helen Marsh',
            at: '16:37',
            body: [
              [
                text(
                  'more',
                  'Actually could you manage another eight? The panel is bigger than I thought',
                ),
              ],
            ],
          },
        ],
      },
      signals: [
        {
          segment: 'photo',
          kind: 'warning',
          cue: 'request',
          title: 'The code is the money',
          why: 'Until you send it, the cards are still yours. Once you do, they are spent within minutes.',
        },
        {
          segment: 'more',
          kind: 'warning',
          cue: 'pressure',
          title: 'The request has grown',
          why: 'Once someone has said yes, the next request is easier to make. A growing favour is a good moment to stop.',
        },
      ],
      question: 'What do you do?',
      decisions: [
        {
          id: 'keep',
          label: 'Send nothing. Ring Colette, then the service desk',
          quality: 'sound',
          outcome:
            'Colette confirms that Helen knows nothing about it. The cards are unused, so Finance keeps them for staff awards.',
          feedback:
            'It is never too late to stop. Having already bought the cards is not a reason to send the codes.',
          next: { ending: 'kept' },
        },
        {
          id: 'send',
          label: 'Send the codes, but say you cannot buy any more',
          quality: 'unsafe',
          outcome: 'The balance on all of the cards is gone before you reach the station.',
          feedback:
            'The cards you already had could still have been saved at that point. Once the codes have gone, nobody can get the money back.',
          next: { ending: 'spent' },
        },
        {
          id: 'deliver',
          label: 'Say you will bring the cards to her at five',
          quality: 'partial',
          outcome:
            'She insists on photos, then stops replying. At five you find Helen, who has no idea what you are talking about.',
          feedback:
            'Offering to hand them over was a clever test, and it worked. Checking with Colette at the start would have saved you the trip.',
          next: { ending: 'kept' },
        },
      ],
    },
  },
  endings: {
    exposed: {
      tone: 'good',
      title: 'A copied voice, recognised in time',
      summary:
        'Nothing was bought. Finance now confirms any request made in Helen’s name by ringing her office, whoever it sounds like.',
    },
    quiet: {
      tone: 'mixed',
      title: 'Not your problem, but somebody else’s',
      summary:
        'You lost nothing. Two days later the same voice came close to moving £42,000, because nobody had been told it existed.',
    },
    kept: {
      tone: 'mixed',
      title: 'Bought, but not lost',
      summary:
        'No codes were shared, so the cards kept their value. Helen thanked you for asking and changed how requests from her office are made.',
    },
    spent: {
      tone: 'bad',
      title: 'The money was gone in minutes',
      summary:
        'The codes were used before you got home, and the retailer could not reverse them. Helen was in a meeting throughout.',
    },
  },
  takeaways: [
    'Check unusual requests from senior people with someone who would know, on a number from the directory.',
    'A familiar voice, face or photo is not proof of who is contacting you.',
    'No genuine request needs you to buy gift cards and send the codes.',
    'Report attempts that fail, because the same people will try somebody else.',
  ],
};
