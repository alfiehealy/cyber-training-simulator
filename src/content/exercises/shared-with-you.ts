import { link, text } from '../build';
import { toLearner } from '../organisation';
import type { Scenario } from '../types';

export const sharedWithYou: Scenario = {
  kind: 'scenario',
  id: 'shared-with-you',
  title: 'Shared with you',
  summary: 'Two documents arrive within an hour of each other, and both need opening.',
  topic: 'access',
  level: 'advanced',
  minutes: 4,
  focus: ['everyone'],
  briefing:
    'Merrow Hale keeps its documents in Cabinet. Dele said at yesterday’s meeting that he would share a draft rota with you, and you are waiting for it.',
  start: 'rota',
  steps: {
    rota: {
      at: '09:30',
      situation: 'The first one arrives while you are making a coffee.',
      surface: {
        type: 'email',
        from: text('from', 'Cabinet', 'no-reply@cabinet.merrowhale.example'),
        to: toLearner,
        sentAt: text('sent', 'Wednesday 09:27'),
        subject: text('subject', 'Dele Adeyemi shared “Spring rota, draft” with you'),
        body: [
          [
            text('who', 'Dele Adeyemi has invited you to edit a document.'),
            text(
              'note',
              '“As promised yesterday. Can you check that the Albion Court shifts look right?”',
            ),
          ],
          [
            link(
              'open',
              'Open in Cabinet',
              'https://cabinet.merrowhale.example/d/spring-rota-draft',
            ),
          ],
          [
            text(
              'footer',
              'You received this because someone at Merrow Hale shared a document with you.',
            ),
          ],
        ],
      },
      signals: [
        {
          segment: 'from',
          kind: 'reassurance',
          cue: 'sender',
          title: 'It comes from a Merrow Hale address',
          why: 'Read a web address from the right. It ends in merrowhale.example, and “cabinet” in front of that is a part of the same organisation.',
        },
        {
          segment: 'note',
          kind: 'reassurance',
          cue: 'context',
          title: 'It mentions something only Dele would know',
          why: 'You were expecting it, from him, about this. An automatic email that matches a real conversation is a good sign.',
        },
        {
          segment: 'open',
          kind: 'reassurance',
          cue: 'destination',
          title: 'The link goes where it says',
          why: 'The destination is the document system you use every day, on the same address as the sender.',
        },
      ],
      checks: [
        {
          id: 'cabinet',
          label: 'Open Cabinet directly and look at “Shared with me”',
          finding: '“Spring rota, draft”, shared by Dele Adeyemi three minutes ago.',
          decisive: true,
        },
      ],
      question: 'What do you do with the first one?',
      decisions: [
        {
          id: 'open',
          label: 'Open it and check the shifts. Dele said that it was coming',
          quality: 'sound',
          outcome:
            'It opens without asking you to sign in. One of the Albion Court shifts is wrong, and you fix it.',
          feedback:
            'This was a genuine message, and treating it as one was the right decision. The aim is to notice what is unusual, not to distrust everything.',
          next: { step: 'consent' },
        },
        {
          id: 'report',
          label: 'Report it and wait for the service desk to check it',
          quality: 'partial',
          outcome:
            'The service desk confirms that it is genuine an hour later. Dele has already asked somebody else to check the rota.',
          feedback:
            'Reporting a genuine message does no lasting harm, and nobody will mind. Here, though, the sender, the link and yesterday’s conversation all agreed.',
          next: { step: 'consent' },
        },
        {
          id: 'ask',
          label: 'Email Dele to ask, and leave it until he answers',
          quality: 'partial',
          outcome: '“Yep, that’s me,” he replies twenty minutes later. You open it.',
          feedback:
            'It was a safe choice, and a sensible one whenever you have a real doubt. Looking in Cabinet itself would have answered it straight away.',
          next: { step: 'consent' },
        },
      ],
    },
    consent: {
      at: '10:15',
      situation:
        'The second document is from a client you have worked with before. You clicked “View document”, signed in as normal, and now see this.',
      surface: {
        type: 'browser',
        tab: 'Permission request',
        address: text(
          'address',
          'https://login.merrowhale.example/consent',
          'The genuine Merrow Hale sign-in page',
        ),
        brand: 'Merrow Hale sign-in',
        heading: text('heading', 'Cabinet Viewer Pro would like access to your account'),
        body: [
          [text('publisher', 'Publisher: not verified')],
          [text('read', 'Read all of your email')],
          [text('send', 'Send email as you')],
          [text('offline', 'Keep this access when you are not using the app')],
        ],
        action: text('accept', 'Accept'),
        footnote: text('tenant', 'Only accept if you trust the publisher of this app.'),
        passwordManager: text('keyring', 'Keyring recognises this site'),
      },
      signals: [
        {
          segment: 'publisher',
          kind: 'warning',
          cue: 'sender',
          title: 'Nobody has vouched for this app',
          why: 'The name is borrowed from a product you use every day, but nobody has verified who made it.',
        },
        {
          segment: 'send',
          kind: 'warning',
          cue: 'request',
          title: 'Permission to write as you',
          why: 'Opening a document does not require sending email. This is what the request is really for.',
        },
        {
          segment: 'offline',
          kind: 'warning',
          cue: 'request',
          title: 'Access that does not end',
          why: 'It carries on after you close the page, and even after you change your password, until somebody removes the app.',
        },
        {
          segment: 'read',
          kind: 'warning',
          cue: 'exposure',
          title: 'Your whole mailbox',
          why: 'It asks for everything rather than one document. Compare what an app wants with what you are trying to do.',
        },
        {
          segment: 'address',
          kind: 'neutral',
          cue: 'destination',
          title: 'The page itself is genuine',
          why: 'That is what makes this difficult. There is no false site and nobody has asked for your password. You are being asked to hand over the access yourself.',
        },
      ],
      question: 'The document is waiting on the other side of this page. What do you do?',
      decisions: [
        {
          id: 'cancel',
          label: 'Close the page, report it and ring the client',
          quality: 'sound',
          outcome:
            'The client is glad you rang. Their account was taken over this morning, and they did not send you anything.',
          feedback:
            'You judged the permissions rather than the page. If an app wants more than the task needs, the answer is no.',
          next: { step: 'extension' },
        },
        {
          id: 'accept-revoke',
          label: 'Accept for now, read the document and remove the app afterwards',
          quality: 'unsafe',
          outcome:
            'There is no document. By the time you find the settings page, 90 messages have gone out in your name.',
          feedback:
            'Software works faster than you can. It needed only a few seconds of access to copy your mailbox and start sending.',
          next: { step: 'granted' },
        },
        {
          id: 'accept',
          label: 'Accept. The address is right and Keyring recognises the site',
          quality: 'unsafe',
          outcome:
            'You see a blank page. You assume that the document has expired and get on with something else.',
          feedback:
            'Those were good checks and both came back clean, because the page was real. The danger was in the list of permissions.',
          next: { step: 'granted' },
        },
      ],
    },
    granted: {
      at: '10:40',
      situation: 'Priya messages you.',
      surface: {
        type: 'chat',
        app: 'Relay',
        contact: text(
          'contact',
          'Priya Nair',
          'Finance manager, Merrow Hale. Sits at the next desk.',
        ),
        presence: text('presence', 'Available'),
        messages: [
          {
            from: 'them',
            author: 'Priya Nair',
            at: '10:39',
            body: [
              [
                text('doc', 'Did you mean to send me a document?'),
                text('wants', 'It wants permission to read my email'),
              ],
            ],
          },
        ],
      },
      signals: [
        {
          segment: 'doc',
          kind: 'warning',
          cue: 'context',
          title: 'It is already using your name',
          why: 'You did not send Priya anything. The app is writing to your contacts from your real account.',
        },
      ],
      question: 'What do you do?',
      decisions: [
        {
          id: 'both',
          label: 'Warn Priya, and ask the service desk to remove the app',
          quality: 'sound',
          outcome:
            'The service desk removes the app for the whole company and finds two other people who had accepted it.',
          feedback:
            'The access belongs to the app, so removing the app is what ends it. The service desk can do that for everybody at once.',
          next: { ending: 'revoked' },
        },
        {
          id: 'password',
          label: 'Tell Priya to ignore it, and change your password straight away',
          quality: 'partial',
          outcome:
            'Your password is new. The app carries on sending until the service desk hears about it at two o’clock.',
          feedback:
            'It is the natural thing to do, and usually a good one. This app never had your password, so changing it made no difference.',
          next: { ending: 'lingered' },
        },
      ],
    },
    extension: {
      at: '11:20',
      situation:
        'Marcus in the sales team has seen you wrestling with documents all morning and wants to help.',
      surface: {
        type: 'chat',
        app: 'Relay',
        contact: text('contact', 'Marcus Webb', 'Account manager, Merrow Hale'),
        presence: text('presence', 'Available'),
        messages: [
          {
            from: 'them',
            author: 'Marcus Webb',
            at: '11:18',
            body: [
              [
                text('offer', 'You should get TabTidy, it saves me about an hour a week.'),
                text('casual', 'It’s just a browser extension, takes ten seconds'),
              ],
              [
                text(
                  'permission',
                  'It says it can “read and change all your data on all websites”, but they all say that',
                ),
              ],
            ],
          },
        ],
      },
      signals: [
        {
          segment: 'permission',
          kind: 'warning',
          cue: 'request',
          title: 'It can see everything you do in the browser',
          why: 'That includes email, payroll and the tenancy system. Some extensions do need this, which is why somebody should look at them first.',
        },
        {
          segment: 'casual',
          kind: 'neutral',
          cue: 'process',
          title: 'He means well',
          why: 'Marcus is a real colleague with a real recommendation. The question is about the software, not about him.',
        },
      ],
      checks: [
        {
          id: 'approved',
          label: 'Search the approved software list for TabTidy',
          finding: 'Not listed. “Request a review: most are answered within two working days.”',
          decisive: true,
        },
      ],
      question: 'What do you say to Marcus?',
      decisions: [
        {
          id: 'request',
          label: 'Thank him, and ask the service desk to review it for both of you',
          quality: 'sound',
          outcome:
            'The review finds that TabTidy was sold to a new owner last month. The service desk suggests an approved alternative.',
          feedback:
            'Extensions change hands, and an update can change what they do. A review protects Marcus as well as you.',
          next: { ending: 'careful' },
        },
        {
          id: 'install',
          label: 'Install it. Marcus has been using it for months without any trouble',
          quality: 'unsafe',
          outcome:
            'It works well. Three weeks later the service desk removes it from both your laptops and asks what it had access to.',
          feedback:
            '“No trouble so far” is what a harmful extension looks like as well. You would not see it reading a page.',
          next: { ending: 'removed-later' },
        },
        {
          id: 'no',
          label: 'Tell him that you do not install things like that',
          quality: 'partial',
          outcome: 'Marcus shrugs. He still has it.',
          feedback:
            'It kept your own browser safe. A request would have taken two minutes and might have got both of you something useful.',
          next: { ending: 'removed-later' },
        },
      ],
    },
  },
  endings: {
    careful: {
      tone: 'good',
      title: 'You read the small print, and it mattered',
      summary:
        'The rota was fixed, the client was warned that their account had been taken over, and one risky extension was removed from the company.',
    },
    'removed-later': {
      tone: 'mixed',
      title: 'The permission request was the easy one',
      summary:
        'You turned away an app that wanted your mailbox. The extension could see just as much, but it came from a friend.',
    },
    revoked: {
      tone: 'mixed',
      title: 'Removed within the hour',
      summary:
        'The app had your mailbox for about 25 minutes. The service desk now blocks unverified apps from asking at all.',
    },
    lingered: {
      tone: 'bad',
      title: 'A new password that changed nothing',
      summary:
        'The app kept sending for more than three hours after you changed your password, and 140 people received a document from you.',
    },
  },
  takeaways: [
    'Read the permissions and compare them with what you are trying to do.',
    'A genuine sign-in page can still ask you to approve something harmful.',
    'If you have approved an app by mistake, ask the service desk to remove it. A new password is not enough.',
    'Check the approved list before you install an extension, whoever recommends it.',
  ],
};
