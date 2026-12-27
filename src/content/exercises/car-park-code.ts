import { text } from '../build';
import type { Scenario } from '../types';

export const carParkCode: Scenario = {
  kind: 'scenario',
  id: 'car-park-code',
  title: 'Scan to pay',
  summary: 'You are late for a site visit and the car park only takes payment by phone.',
  topic: 'messages',
  level: 'foundation',
  minutes: 3,
  focus: ['premises'],
  briefing:
    'You are visiting a client in York and have parked in a public car park. Your meeting starts in twelve minutes, and it is a six-minute walk.',
  start: 'sign',
  steps: {
    sign: {
      at: '10:48',
      situation: 'There is one sign, by the entrance. The ticket machine has been removed.',
      surface: {
        type: 'notice',
        place: 'Foss Row car park, York',
        operator: text('operator', 'Parkway'),
        heading: text('heading', 'Pay by phone'),
        details: [
          text('app', 'Use the Parkway app. Location 8814.'),
          text('phone', 'Or ring 01632 960188 and quote the location number.'),
          text('tariff', 'Up to 2 hours £3.40. All day £9.00.'),
        ],
        sticker: text('sticker', 'QUICK PAY. Scan here', 'pay-parkway.example/8814'),
        condition: text(
          'condition',
          'The code is on a glossy sticker, slightly crooked, covering part of the sign',
        ),
      },
      signals: [
        {
          segment: 'condition',
          kind: 'warning',
          cue: 'context',
          title: 'It was added afterwards',
          why: 'The rest of the sign is printed metal. A sticker over the top could have been put there by anyone with a printer.',
        },
        {
          segment: 'sticker',
          kind: 'warning',
          cue: 'destination',
          title: 'A web address the sign does not mention',
          why: 'The sign tells you to use the app or ring a number. Your camera shows the address before you open it, and this one belongs to neither.',
        },
        {
          segment: 'app',
          kind: 'reassurance',
          cue: 'process',
          title: 'The sign gives you another way to pay',
          why: 'It is printed on the sign itself, and you can find the app in your phone’s own app store.',
        },
      ],
      question: 'You need to pay and go. How do you do it?',
      decisions: [
        {
          id: 'app',
          label: 'Use the Parkway app and enter location 8814',
          quality: 'sound',
          outcome: 'It takes two minutes to install. You pay £3.40 and set off.',
          feedback:
            'You used the route printed on the sign itself. It cost two minutes and meant that you never had to judge the sticker.',
          next: { step: 'sticker' },
        },
        {
          id: 'scan',
          label: 'Scan the code and check the page before you pay',
          quality: 'partial',
          outcome:
            'A payment page opens. It has the right colours and it already knows the location number.',
          feedback:
            'Scanning is not dangerous by itself. The trouble is that you will now be judging a page that was made to convince you, on a small screen, in a hurry.',
          next: { step: 'page' },
        },
        {
          id: 'skip',
          label: 'Go without paying, as the sign looks tampered with',
          quality: 'partial',
          outcome:
            'You make your meeting. There is a £60 parking charge notice on the windscreen when you get back.',
          feedback:
            'You were right about the sticker, but the car park still needed paying. The app and the phone number were both genuine.',
          next: { step: 'sticker' },
        },
      ],
    },
    page: {
      at: '10:50',
      situation: 'The page has loaded on your phone. You have ten minutes.',
      surface: {
        type: 'browser',
        tab: 'Quick pay',
        address: text('address', 'https://pay-parkway.example/8814'),
        brand: 'Parkway',
        heading: text('heading', 'Pay for location 8814'),
        body: [
          [
            text(
              'offer',
              'Pay £1.00 now to register your card. Parking is charged when you leave.',
            ),
          ],
        ],
        fields: [
          text('reg', 'Vehicle registration'),
          text('card', 'Card number, expiry and security code'),
          text('bank', 'Bank name and mobile number'),
        ],
        action: text('submit', 'Pay £1.00'),
        footnote: text('padlock', 'Your connection to this site is secure'),
      },
      signals: [
        {
          segment: 'address',
          kind: 'warning',
          cue: 'destination',
          title: 'Not an address that appears on the sign',
          why: 'Real parking companies do use long or unusual addresses, which makes this hard to judge. That is a reason to use the app rather than to guess.',
        },
        {
          segment: 'offer',
          kind: 'warning',
          cue: 'context',
          title: 'The price does not match the sign',
          why: 'The sign says £3.40 for two hours. A token £1 is a common way to make handing over your card details feel harmless.',
        },
        {
          segment: 'bank',
          kind: 'warning',
          cue: 'request',
          title: 'Your bank’s name and your mobile number',
          why: 'Paying for parking does not need either. Together they set up a follow-up call from someone claiming to be your bank.',
        },
      ],
      question: 'What do you do with the page?',
      decisions: [
        {
          id: 'close',
          label: 'Close it, then use the app or the phone number on the sign',
          quality: 'sound',
          outcome: 'You pay £3.40 through the app and reach the meeting with a minute to spare.',
          feedback:
            'Nothing had been given away yet. Leaving a page costs nothing, however far you have got.',
          next: { step: 'sticker' },
        },
        {
          id: 'pay',
          label: 'Pay the £1 now, and query it later if you need to',
          quality: 'unsafe',
          outcome: 'The page says “Payment received”. That evening, your phone rings.',
          feedback:
            'The pound was never the point. The page collected everything needed to sound like your bank later on.',
          next: { step: 'bankcall' },
        },
      ],
    },
    bankcall: {
      at: '18:20',
      situation: 'You are at home. The caller says there is a problem with your card.',
      surface: {
        type: 'call',
        direction: 'incoming',
        caller: text('caller', 'Unknown caller', 'Not in your contacts'),
        number: text('number', '020 7946 0755'),
        lines: [
          {
            speaker: 'them',
            said: text('intro', 'Good evening, I’m calling from your bank’s fraud team.'),
          },
          {
            speaker: 'them',
            said: text(
              'knows',
              'Did you make a payment of one pound in York today? We think your card has been copied.',
            ),
          },
          {
            speaker: 'them',
            said: text(
              'move',
              'To protect your savings we need to move them to a safe account. I’ll take you through it now.',
            ),
          },
        ],
      },
      signals: [
        {
          segment: 'knows',
          kind: 'warning',
          cue: 'context',
          title: 'They know about the £1',
          why: 'It sounds like proof that this is your bank. The people who took the payment know about it as well.',
        },
        {
          segment: 'move',
          kind: 'warning',
          cue: 'request',
          title: 'A “safe account”',
          why: 'No bank will ever ask you to move money to keep it safe. This phrase is always a fraud.',
        },
      ],
      question: 'What do you do?',
      decisions: [
        {
          id: 'ring159',
          label: 'Hang up and dial 159 to reach your bank',
          quality: 'sound',
          outcome:
            'Your bank cancels the card and refunds the £1. There had been two attempts to use it already.',
          feedback:
            '159 connects you to most UK banks. Because you dialled it yourself, you know who is answering. The number on the back of your card works too.',
          next: { ending: 'card-saved' },
        },
        {
          id: 'move',
          label: 'Follow the steps, since they know about the payment',
          quality: 'unsafe',
          outcome:
            '£3,200 leaves your savings. The caller thanks you and says a new card is on its way.',
          feedback:
            'The first page existed so that this call would be believable. Money moved this way goes quickly. Banks usually have to refund it, so ring 159 at once, however foolish you feel.',
          next: { ending: 'savings' },
        },
        {
          id: 'hangup',
          label: 'Hang up and check your statement at the weekend',
          quality: 'partial',
          outcome: 'By Saturday there are four payments on the card that you do not recognise.',
          feedback:
            'You were right to end the call, but the card details were still out there. Your bank could have cancelled the card that evening.',
          next: { ending: 'card-used' },
        },
      ],
    },
    sticker: {
      at: '12:40',
      situation:
        'You are back at the car. Another driver is standing at the sign with her phone out, about to scan the sticker.',
      surface: {
        type: 'scene',
        place: 'Foss Row car park, York',
        plan: 'car-park',
        observations: [
          text('driver', 'She has a small child with her and is clearly in a rush'),
          text('camera', 'Her camera is pointed at the QUICK PAY sticker'),
          text('attendant', 'There is nobody from Parkway on site'),
          text('number', 'The operator’s phone number is printed at the bottom of the sign'),
        ],
      },
      signals: [
        {
          segment: 'camera',
          kind: 'warning',
          cue: 'context',
          title: 'She is about to open the same page',
          why: 'You know something about this sign that she does not.',
        },
      ],
      question: 'What do you do?',
      decisions: [
        {
          id: 'both',
          label: 'Tell her about the sticker, then ring the operator',
          quality: 'sound',
          outcome:
            'She thanks you and uses the app. The operator sends someone that afternoon and finds stickers on six more signs.',
          feedback:
            'Reporting is just as useful outside work. The operator had no idea that the stickers were there.',
          next: { ending: 'removed' },
        },
        {
          id: 'peel',
          label: 'Peel the sticker off and bin it',
          quality: 'partial',
          outcome: 'This sign is clean. The ones on the other two entrances are not.',
          feedback:
            'It helped the next few drivers. The operator needed to know, both to check its other signs and to warn people who had already paid.',
          next: { ending: 'one-sign' },
        },
        {
          id: 'leave',
          label: 'Say nothing, as she is a stranger and already in a rush',
          quality: 'partial',
          outcome: 'She scans it as you pull out of your space.',
          feedback:
            'The hesitation is understandable. “I’d use the app, that sticker looks dodgy” takes three seconds.',
          next: { ending: 'one-sign' },
        },
      ],
    },
  },
  endings: {
    removed: {
      tone: 'good',
      title: 'Seven stickers came down',
      summary:
        'You never gave your card details to the sticker. The operator warned its customers the same evening.',
    },
    'one-sign': {
      tone: 'mixed',
      title: 'You were not caught, but the stickers stayed up',
      summary:
        'Your own card details were safe. The other signs in the car park kept working for whoever had put them there.',
    },
    'card-saved': {
      tone: 'mixed',
      title: 'Your card was cancelled in time',
      summary:
        'The card details were taken, but you reached your bank before anyone could use them.',
    },
    'card-used': {
      tone: 'mixed',
      title: 'Four payments you did not make',
      summary:
        'Your bank refunded them, but you spent a week without a card. Ringing that evening would have prevented them.',
    },
    savings: {
      tone: 'bad',
      title: 'A pound for parking, and then £3,200',
      summary:
        'You rang your bank the next morning and most of it was refunded. The call only worked because of what the parking page had collected.',
    },
  },
  takeaways: [
    'Treat a QR code like a link from a stranger, and look at the address before you open it.',
    'Pay through an app or number that is printed on the sign itself.',
    'If “your bank” rings, hang up and dial 159.',
    'If you entered card details on a page you now doubt, ring your bank the same day.',
  ],
};
