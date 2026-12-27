import { link, text } from '../build';
import { externalBanner, toLearner } from '../organisation';
import type { Inbox, InboxMessage } from '../types';

/** Newest first, as a mailbox shows them. */
const messages: InboxMessage[] = [
  {
    id: 'delivery',
    genuine: true,
    surface: {
      type: 'email',
      from: text('from', 'Priya Nair', 'priya.nair@merrowhale.example'),
      to: toLearner,
      sentAt: text('sent', 'Monday 08:38'),
      subject: text('subject', 'PO 20418, did the ladders turn up?'),
      body: [
        [text('greeting', 'Morning Jordan,')],
        [
          text(
            'ask',
            'Trying to close off last month. Can you tell me whether PO 20418 (the ladders for Albion Court) was delivered in full?',
          ),
          text('why', 'Their invoice is sitting with me until I know.'),
        ],
        [text('close', 'No rush, any time today. P')],
      ],
    },
    signals: [
      {
        segment: 'from',
        kind: 'reassurance',
        cue: 'sender',
        title: 'Priya’s real address',
        why: 'It is correct, and there is no external banner.',
      },
      {
        segment: 'ask',
        kind: 'reassurance',
        cue: 'context',
        title: 'It concerns something you ordered',
        why: 'A specific order that you would recognise, from the person who would ask about it.',
      },
      {
        segment: 'close',
        kind: 'reassurance',
        cue: 'pressure',
        title: 'There is no hurry',
        why: 'She is asking a question, not for money or access.',
      },
    ],
    verdicts: {
      act: {
        quality: 'sound',
        feedback: 'A normal question from a colleague about work that you know. Answer it.',
      },
      verify: {
        quality: 'partial',
        feedback:
          'It would do no harm, but nothing here is out of the ordinary, and all she wants is a yes or a no.',
      },
      report: {
        quality: 'partial',
        feedback: 'This was genuine. Priya is still waiting to hear about the ladders.',
      },
    },
  },
  {
    id: 'pay-review',
    genuine: false,
    surface: {
      type: 'email',
      from: text('from', 'HR Confidential', 'hr@peopleteam-notices.example'),
      to: toLearner,
      sentAt: text('sent', 'Monday 08:36'),
      subject: text('subject', 'Invitation: Your pay review, private'),
      banner: externalBanner,
      event: {
        when: text('when', 'Today, 09:00 to 09:15'),
        where: text(
          'where',
          'Relay meeting: join in browser',
          'https://relay-join.example/m/4471?signin=1',
        ),
      },
      body: [
        [
          text('about', 'This meeting is about a change to your pay.'),
          text('private', 'Please do not discuss it with your manager beforehand.'),
        ],
      ],
    },
    signals: [
      {
        segment: 'where',
        kind: 'warning',
        cue: 'destination',
        title: 'The meeting link is not a Relay address',
        why: 'It leads to an outside site that asks you to sign in first. Calendar invitations can carry links like any other message.',
      },
      {
        segment: 'when',
        kind: 'warning',
        cue: 'pressure',
        title: 'It starts in less than half an hour',
        why: 'You have just enough time to worry, and not enough to ask anybody.',
      },
      {
        segment: 'private',
        kind: 'warning',
        cue: 'secrecy',
        title: 'It keeps your manager out of it',
        why: 'A real pay conversation would normally involve them.',
      },
      {
        segment: 'from',
        kind: 'warning',
        cue: 'sender',
        title: 'Not the People Team',
        why: 'The real team writes from people@merrowhale.example.',
      },
    ],
    verdicts: {
      act: {
        quality: 'unsafe',
        feedback:
          'Joining would have taken you to a false sign-in page. Few subjects make people click faster than their own pay.',
      },
      verify: {
        quality: 'sound',
        feedback: 'Ringing the People Team would clear it up in a minute. Report it as well.',
      },
      report: {
        quality: 'sound',
        feedback:
          'It was sudden, secret and from outside. Invitations deserve the same scrutiny as email.',
      },
    },
  },
  {
    id: 'quick-question',
    genuine: false,
    surface: {
      type: 'email',
      from: text('from', 'Helen Marsh', 'helen.marsh.md@inbox-mail.example'),
      to: toLearner,
      sentAt: text('sent', 'Monday 08:24'),
      subject: text('subject', 'Are you at your desk?'),
      banner: externalBanner,
      body: [
        [
          text('opener', 'Jordan, I need a quick favour before my nine o’clock.'),
          text('reply', 'Reply here rather than ringing, I am about to go in.'),
        ],
        [text('signature', 'Helen Marsh, Managing Director. Sent from my phone')],
      ],
    },
    signals: [
      {
        segment: 'from',
        kind: 'warning',
        cue: 'sender',
        title: 'The right name on the wrong address',
        why: 'Phones often show only the name. Behind it is a free email account, not merrowhale.example.',
      },
      {
        segment: 'reply',
        kind: 'warning',
        cue: 'secrecy',
        title: 'It rules out a phone call',
        why: 'A phone call would end it at once, so the message makes sure that you do not think of making one.',
      },
      {
        segment: 'opener',
        kind: 'warning',
        cue: 'process',
        title: 'It gives no details on purpose',
        why: 'There is no link for a filter to catch. The real request comes after you reply, once you are already helping.',
      },
    ],
    verdicts: {
      act: {
        quality: 'unsafe',
        feedback:
          'Replying feels harmless, but it tells them you are willing to help. The next message would ask for gift cards or a payment.',
      },
      verify: {
        quality: 'sound',
        feedback:
          'Ringing Helen’s office is a good answer, and it is the very thing that the message tried to prevent.',
      },
      report: {
        quality: 'sound',
        feedback: 'You looked behind the display name. That alone settles this one.',
      },
    },
  },
  {
    id: 'lift-visit',
    genuine: true,
    surface: {
      type: 'email',
      from: text('from', 'Brackenfield Lifts Service Team', 'service@brackenfieldlifts.example'),
      to: toLearner,
      sentAt: text('sent', 'Monday 08:19'),
      subject: text('subject', 'Service visit confirmed: Wellington Street, Thursday 08:30'),
      banner: externalBanner,
      body: [
        [
          text(
            'confirm',
            'This is to confirm Thursday’s service visit to Wellington Street, booked by you on 2 March.',
          ),
        ],
        [
          text(
            'engineer',
            'Engineer: Stuart Lyle. He will report to reception and carry photo ID.',
          ),
        ],
        [text('change', 'If the time no longer suits, ring us on 0113 496 0142.')],
      ],
      attachments: [text('file', 'Visit checklist.pdf', 'PDF document, 88 KB')],
    },
    signals: [
      {
        segment: 'banner',
        kind: 'neutral',
        cue: 'sender',
        title: 'External is normal for a supplier',
        why: 'The banner matters when a message claims to come from inside the company. This one does not.',
      },
      {
        segment: 'from',
        kind: 'reassurance',
        cue: 'sender',
        title: 'The address you have on record',
        why: 'It is brackenfieldlifts, spelt correctly, which matches the supplier record.',
      },
      {
        segment: 'confirm',
        kind: 'reassurance',
        cue: 'context',
        title: 'You made this booking',
        why: 'The site, the day and the booking date all match something that you did yourself.',
      },
    ],
    verdicts: {
      act: {
        quality: 'sound',
        feedback: 'You made the booking, and the address and phone number match your records.',
      },
      verify: {
        quality: 'sound',
        feedback:
          'A quick look at your calendar settles it. That is reasonable for an external message with an attachment.',
      },
      report: {
        quality: 'partial',
        feedback: 'This was genuine. The external banner is expected on anything from a supplier.',
      },
    },
  },
  {
    id: 'secure-document',
    genuine: false,
    surface: {
      type: 'email',
      from: text('from', 'Graham Tully', 'graham.tully@brackenfieldlifts.example'),
      to: text('to', 'Undisclosed recipients'),
      sentAt: text('sent', 'Monday 08:09'),
      subject: text('subject', 'Graham Tully has sent you a secure document'),
      banner: externalBanner,
      body: [
        [text('body', 'Please find a secure document for your review.')],
        [
          link('link', 'View document', 'https://securedocs-view.example/s/88213'),
          text('signin', 'You will need to sign in with your work email and password.'),
        ],
        [text('signature', 'Graham Tully, Accounts, Brackenfield Lifts, 0113 496 0142')],
      ],
    },
    signals: [
      {
        segment: 'to',
        kind: 'warning',
        cue: 'context',
        title: 'Sent to a hidden list',
        why: 'Graham writes to you by name. This went to everybody in his address book.',
      },
      {
        segment: 'signin',
        kind: 'warning',
        cue: 'request',
        title: 'Your work password, on someone else’s site',
        why: 'No outside service needs your Merrow Hale password.',
      },
      {
        segment: 'link',
        kind: 'warning',
        cue: 'destination',
        title: 'Neither his company nor yours',
        why: 'The document is on a site that has nothing to do with Brackenfield Lifts.',
      },
      {
        segment: 'from',
        kind: 'neutral',
        cue: 'sender',
        title: 'The address really is Graham’s',
        why: 'His account has been taken over, so a correct address is no help here. Look at what the message wants from you.',
      },
    ],
    verdicts: {
      act: {
        quality: 'unsafe',
        feedback:
          'The address was genuine, which makes this the hardest message in the set. The request for your work password was the giveaway.',
      },
      verify: {
        quality: 'sound',
        feedback:
          'Ringing Graham on the number you have for him is ideal, because he may not know that his account has been taken over.',
      },
      report: {
        quality: 'sound',
        feedback:
          'You judged the request rather than the sender. It would be a kindness to ring Graham as well.',
      },
    },
  },
  {
    id: 'training-due',
    genuine: true,
    surface: {
      type: 'email',
      from: text('from', 'People Team', 'people@merrowhale.example'),
      to: toLearner,
      sentAt: text('sent', 'Monday 08:00'),
      subject: text('subject', 'Reminder: fire safety refresher due on Friday'),
      body: [
        [
          text('deadline', 'Your annual fire safety refresher is due by 5pm on Friday.'),
          text('length', 'It takes about fifteen minutes.'),
        ],
        [link('link', 'Open the learning site', 'https://learning.merrowhale.example/fire-safety')],
        [text('manual', 'You can also find it on the intranet under Learning.')],
      ],
    },
    signals: [
      {
        segment: 'link',
        kind: 'reassurance',
        cue: 'destination',
        title: 'The link stays inside merrowhale.example',
        why: 'The last part before the first slash is what counts. Here it is your own organisation.',
      },
      {
        segment: 'manual',
        kind: 'reassurance',
        cue: 'process',
        title: 'It offers another way in',
        why: 'A fraudulent message needs you to use its link. This one is happy for you to go through the intranet.',
      },
      {
        segment: 'deadline',
        kind: 'neutral',
        cue: 'pressure',
        title: 'Deadlines are not always a trick',
        why: 'A week’s notice for a yearly course is ordinary. Pressure looks more like “today” or “within the hour”.',
      },
    ],
    verdicts: {
      act: {
        quality: 'sound',
        feedback:
          'It has a link and a deadline, but both of them hold up. The address is yours and the timing is reasonable.',
      },
      verify: {
        quality: 'sound',
        feedback:
          'Going through the intranet instead of the link is a good habit, and the email itself suggests it.',
      },
      report: {
        quality: 'partial',
        feedback:
          'This was genuine. A link and a deadline are worth a look, but here the address was right.',
      },
    },
  },
  {
    id: 'voicemail',
    genuine: false,
    surface: {
      type: 'email',
      from: text('from', 'Voicemail Service', 'voicemail@pbx-messages.example'),
      to: toLearner,
      sentAt: text('sent', 'Monday 07:42'),
      subject: text('subject', 'New voice message (0:41) from 0113 496 0***'),
      banner: externalBanner,
      body: [
        [text('new', 'You have one new voice message. Open the attachment to listen.')],
        [text('delete', 'Messages are deleted after 48 hours.')],
      ],
      attachments: [text('file', 'VM_0741.html', 'Web page, 19 KB. This is not an audio file')],
    },
    signals: [
      {
        segment: 'file',
        kind: 'warning',
        cue: 'request',
        title: 'A web page, not a recording',
        why: 'The name ends in .html. Opening it would show a sign-in page stored on your own laptop, where web filters cannot see it.',
      },
      {
        segment: 'from',
        kind: 'warning',
        cue: 'sender',
        title: 'Not your phone system',
        why: 'Voicemail at Merrow Hale appears on the phone itself. This is an outside address with a generic name.',
      },
    ],
    verdicts: {
      act: {
        quality: 'unsafe',
        feedback:
          'The attachment opens a copy of your sign-in page. The type of the file matters more than its name.',
      },
      verify: {
        quality: 'sound',
        feedback:
          'Checking your phone for a real voicemail answers it safely. Report the email too, so that it can be removed for everyone.',
      },
      report: {
        quality: 'sound',
        feedback: 'You spotted that a voicemail should not arrive as a web page.',
      },
    },
  },
  {
    id: 'maintenance',
    genuine: true,
    surface: {
      type: 'email',
      from: text('from', 'IT Service Desk', 'servicedesk@merrowhale.example'),
      to: text('to', 'All staff', 'all-staff@merrowhale.example'),
      sentAt: text('sent', 'Monday 07:30'),
      subject: text('subject', 'Postroom unavailable on Saturday morning'),
      body: [
        [
          text(
            'what',
            'Postroom will be unavailable between 06:00 and 09:00 this Saturday while we carry out maintenance.',
          ),
        ],
        [
          text(
            'nothing',
            'You do not need to do anything. Messages sent during that time will arrive afterwards.',
          ),
        ],
        [text('contact', 'Questions: extension 4400, or the service desk page on the intranet.')],
      ],
    },
    signals: [
      {
        segment: 'nothing',
        kind: 'reassurance',
        cue: 'request',
        title: 'It does not ask for anything',
        why: 'There is no link, no form and no deadline. A message that wants nothing from you is rarely a threat.',
      },
      {
        segment: 'from',
        kind: 'reassurance',
        cue: 'sender',
        title: 'The service desk’s real address',
        why: 'It is the same address and extension that you will find in the directory.',
      },
    ],
    verdicts: {
      act: {
        quality: 'sound',
        feedback: 'Routine notice, correct address, nothing to click. Noted and done.',
      },
      verify: {
        quality: 'partial',
        feedback:
          'You could check the intranet, but there is nothing here that could go wrong if you simply read it.',
      },
      report: {
        quality: 'partial',
        feedback:
          'This was genuine. It is a normal announcement that asks you to do nothing at all.',
      },
    },
  },
  {
    id: 'authenticator-code',
    genuine: false,
    surface: {
      type: 'email',
      from: text('from', 'Account Security', 'security@mfa-renewal.example'),
      to: toLearner,
      sentAt: text('sent', 'Monday 06:45'),
      subject: text('subject', 'Your authenticator registration ends today'),
      banner: externalBanner,
      body: [
        [
          text(
            'expiry',
            'Your authenticator app must be registered again to keep access to your work account.',
          ),
        ],
        [
          text('scan', 'Scan the code in the attached image with your phone’s camera.'),
          text('phone', 'This cannot be completed on a computer.'),
        ],
      ],
      attachments: [
        text(
          'file',
          'renew.png',
          'Image containing a QR code. It leads to https://mfa-renewal.example/start',
        ),
      ],
    },
    signals: [
      {
        segment: 'scan',
        kind: 'warning',
        cue: 'process',
        title: 'A QR code in an email',
        why: 'The code hides a link from the filters that check your email, and from you.',
      },
      {
        segment: 'phone',
        kind: 'warning',
        cue: 'secrecy',
        title: 'It moves you to your phone',
        why: 'Your phone has fewer protections than your work laptop, and a smaller address bar.',
      },
      {
        segment: 'from',
        kind: 'warning',
        cue: 'sender',
        title: 'A security team with no company',
        why: 'It does not say whose security team it is, and the address is not yours.',
      },
      {
        segment: 'subject',
        kind: 'warning',
        cue: 'pressure',
        title: 'It ends today',
        why: 'Authenticator apps do not expire like this. Any real change would come with notice from the service desk.',
      },
    ],
    verdicts: {
      act: {
        quality: 'unsafe',
        feedback:
          'The code leads to a copy of your sign-in page. Filling it in would have let somebody sign in as you and register their own phone.',
      },
      verify: {
        quality: 'sound',
        feedback:
          'The service desk would tell you that nothing has expired. Report it too, as this one tends to go to everybody.',
      },
      report: {
        quality: 'sound',
        feedback:
          'It used a QR code to get around both the filters and your own habits. Well reported.',
      },
    },
  },
  {
    id: 'keyring-health',
    genuine: true,
    surface: {
      type: 'email',
      from: text('from', 'Keyring', 'reports@keyring.merrowhale.example'),
      to: toLearner,
      sentAt: text('sent', 'Monday 06:00'),
      subject: text('subject', 'Your monthly password report'),
      body: [
        [
          text(
            'result',
            'You have 31 saved passwords. Two of them are used in more than one place.',
          ),
        ],
        [
          text('action', 'To change them, open the Keyring app and choose Password health.'),
          text('nolink', 'We do not include links in this email.'),
        ],
      ],
    },
    signals: [
      {
        segment: 'nolink',
        kind: 'reassurance',
        cue: 'process',
        title: 'It sends you to the app, not to a link',
        why: 'You open the app yourself, so there is no destination to get wrong.',
      },
      {
        segment: 'from',
        kind: 'reassurance',
        cue: 'sender',
        title: 'It ends in merrowhale.example',
        why: '“keyring” at the front is a part of your organisation’s own address.',
      },
    ],
    verdicts: {
      act: {
        quality: 'sound',
        feedback:
          'A security email done properly: nothing to click, and it directs you to an app you already have.',
      },
      verify: {
        quality: 'sound',
        feedback:
          'Opening the app is both the check and the task, so this comes to the same thing.',
      },
      report: {
        quality: 'partial',
        feedback:
          'This was genuine. The subject is one that fraudsters like to use, but it avoids asking you to click.',
      },
    },
  },
  {
    id: 'mailbox-full',
    genuine: false,
    surface: {
      type: 'email',
      from: text('from', 'Tom Ashworth, IT', 'tom.ashworth@rnerrowhale.example'),
      to: toLearner,
      sentAt: text('sent', 'Sunday 22:30'),
      subject: text('subject', '6 messages are being held: mailbox 98% full'),
      banner: externalBanner,
      body: [
        [text('full', 'Your mailbox is almost full and six incoming messages have been held.')],
        [
          link('link', 'Release messages', 'https://postroom.rnerrowhale.example/release'),
          text('lost', 'Held messages are permanently deleted at noon on Monday.'),
        ],
        [text('signature', 'Tom Ashworth, IT Service Desk, extension 4400')],
      ],
    },
    signals: [
      {
        segment: 'from',
        kind: 'warning',
        cue: 'sender',
        title: 'It begins with “rn”, not “m”',
        why: 'Side by side, “rnerrowhale” and “merrowhale” look almost the same. Reading it letter by letter is the only way to see it.',
      },
      {
        segment: 'banner',
        kind: 'warning',
        cue: 'context',
        title: 'IT, writing from outside the company',
        why: 'Your eyes may miss the spelling, but the mail system did not. This is what the banner is for.',
      },
      {
        segment: 'link',
        kind: 'warning',
        cue: 'destination',
        title: 'The same trick in the link',
        why: 'It would open a copy of your sign-in page at an address that looks almost right.',
      },
      {
        segment: 'lost',
        kind: 'warning',
        cue: 'pressure',
        title: 'Something you will lose by noon',
        why: 'You cannot see which messages are being held, so you cannot judge whether it matters.',
      },
    ],
    verdicts: {
      act: {
        quality: 'unsafe',
        feedback:
          'The spelling is very hard to spot, but the external banner on a message from your own IT team was not.',
      },
      verify: {
        quality: 'sound',
        feedback:
          'Ringing extension 4400 would reach the real Tom, who would ask you to report it.',
      },
      report: {
        quality: 'sound',
        feedback:
          'It is a convincing copy of a real colleague. Reporting it protects everyone who reads more quickly than you did.',
      },
    },
  },
  {
    id: 'helen-update',
    genuine: true,
    surface: {
      type: 'email',
      from: text('from', 'Helen Marsh', 'helen.marsh@merrowhale.example'),
      to: text('to', 'All staff', 'all-staff@merrowhale.example'),
      sentAt: text('sent', 'Sunday 21:47'),
      subject: text('subject', 'thank you, and a bit of news'),
      body: [
        [
          text(
            'typo',
            'Sorry for the late email, and for typing this on my phone so excuse any mistkaes.',
          ),
        ],
        [
          text(
            'news',
            'We found out on Friday that we have kept the Albion Court contract for another four years. That is down to all of you.',
          ),
        ],
        [text('invite', 'Cakes in the second-floor kitchen on Wednesday from 11. Helen')],
      ],
    },
    signals: [
      {
        segment: 'typo',
        kind: 'neutral',
        cue: 'context',
        title: 'Spelling mistakes prove very little',
        why: 'Real people make them, and most fraudulent messages no longer do.',
      },
      {
        segment: 'from',
        kind: 'reassurance',
        cue: 'sender',
        title: 'Helen’s real address',
        why: 'Unusual time and informal tone, but the right address and no external banner.',
      },
      {
        segment: 'invite',
        kind: 'reassurance',
        cue: 'request',
        title: 'The only request is to eat cake',
        why: 'She is not asking for money, details or secrecy.',
      },
    ],
    verdicts: {
      act: {
        quality: 'sound',
        feedback:
          'Late, informal and misspelt, and entirely genuine. The address and the content both fit.',
      },
      verify: {
        quality: 'partial',
        feedback: 'There is nothing here to verify. It does not ask you for anything.',
      },
      report: {
        quality: 'partial',
        feedback: 'This was genuine. Typing errors and odd hours are weak evidence by themselves.',
      },
    },
  },
  {
    id: 'tenant-question',
    genuine: true,
    surface: {
      type: 'email',
      from: text('from', 'R. Hartley', 'ros.hartley@post.example'),
      to: text('to', 'Operations', 'operations@merrowhale.example'),
      sentAt: text('sent', 'Sunday 16:20'),
      subject: text('subject', 'Bike store at Albion Court'),
      banner: externalBanner,
      body: [
        [text('greeting', 'Dear Sir or Madam,')],
        [
          text(
            'ask',
            'I live at Albion Court and the light in the bike store has been out since Tuesday. Could someone please take a look?',
          ),
        ],
        [
          text(
            'thanks',
            'I am in most mornings if you need to be let in. Many thanks, Rosalind Hartley (flat 22)',
          ),
        ],
      ],
    },
    signals: [
      {
        segment: 'from',
        kind: 'neutral',
        cue: 'sender',
        title: 'Unknown is not the same as suspicious',
        why: 'The public writes to the operations address every day, and most people use a personal email account.',
      },
      {
        segment: 'ask',
        kind: 'reassurance',
        cue: 'request',
        title: 'A reasonable request that you can act on safely',
        why: 'It has no links or attachments, and it asks you to do your job in a place that you look after.',
      },
    ],
    verdicts: {
      act: {
        quality: 'sound',
        feedback:
          'A tenant with a broken light. You can deal with it without clicking or sharing anything.',
      },
      verify: {
        quality: 'sound',
        feedback:
          'Checking the tenancy record before you arrange access is sensible, and it does not hold anything up.',
      },
      report: {
        quality: 'partial',
        feedback:
          'This was genuine. A stranger’s address is normal here, and the bike store is still dark.',
      },
    },
  },
  {
    id: 'parcel',
    genuine: false,
    surface: {
      type: 'email',
      from: text('from', 'Northway Parcels', 'notice@northway-redelivery.example'),
      to: toLearner,
      sentAt: text('sent', 'Sunday 14:05'),
      subject: text('subject', 'We could not deliver your parcel'),
      banner: externalBanner,
      body: [
        [
          text(
            'missed',
            'A parcel addressed to you could not be delivered because £1.45 postage was not paid.',
          ),
        ],
        [
          text('deadline', 'It will be returned to the sender after 24 hours.'),
          link('link', 'Pay and rebook delivery', 'https://northway-redelivery.example/pay'),
        ],
      ],
    },
    signals: [
      {
        segment: 'missed',
        kind: 'warning',
        cue: 'context',
        title: 'No sender and no tracking number',
        why: 'It says nothing you could check. A real carrier would tell you which parcel it means.',
      },
      {
        segment: 'deadline',
        kind: 'warning',
        cue: 'pressure',
        title: 'Twenty-four hours',
        why: 'Just short enough to make you deal with it before you have checked it.',
      },
      {
        segment: 'link',
        kind: 'warning',
        cue: 'request',
        title: 'A tiny payment',
        why: 'The £1.45 is an excuse to collect your card details.',
      },
    ],
    verdicts: {
      act: {
        quality: 'unsafe',
        feedback:
          'The page would have taken your card number for the sake of £1.45. Many people do have a parcel on the way, which is why this works.',
      },
      verify: {
        quality: 'sound',
        feedback:
          'Checking your order on the shop’s own site is a safe way to find out. Report it as well, because colleagues will have had the same message.',
      },
      report: {
        quality: 'sound',
        feedback:
          'It gave no parcel details, wanted a small payment and set a short deadline. Well reported.',
      },
    },
  },
];

export const mondayInbox: Inbox = {
  kind: 'inbox',
  id: 'monday-inbox',
  title: 'Monday, twenty to nine',
  summary: 'Eight messages are waiting. Decide what to do with each of them.',
  topic: 'messages',
  level: 'intermediate',
  minutes: 7,
  focus: ['everyone'],
  briefing:
    'You have twenty minutes before your first meeting and eight unread messages. Some need answering, and some should not be answered by anybody. Each time you repeat this exercise, a different set is drawn.',
  draw: { genuine: 4, suspicious: 4 },
  messages,
  takeaways: [
    'Look at the address behind the name before you act on any request.',
    'An external banner on a message from your own organisation is a strong warning.',
    'When the sender checks out, judge what you are being asked to do.',
    'If you are unsure, check through a route that the message did not give you.',
  ],
};
