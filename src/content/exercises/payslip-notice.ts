import { link, text } from '../build';
import { externalBanner, toLearner } from '../organisation';
import type { Scenario } from '../types';

export const payslipNotice: Scenario = {
  kind: 'scenario',
  id: 'payslip-notice',
  title: 'The payslip notice',
  summary: 'Payroll wants your details confirmed before Friday’s pay run.',
  topic: 'messages',
  level: 'foundation',
  minutes: 4,
  focus: ['everyone'],
  briefing:
    'It is Thursday morning, the day before payday. You are working through your email before a call at ten past nine.',
  start: 'email',
  steps: {
    email: {
      at: '08:52',
      situation:
        'This arrived ten minutes ago. Payday is tomorrow, and you did hear someone mention that HR systems were being replaced this year.',
      surface: {
        type: 'email',
        from: text('from', 'Merrow Hale Payroll', 'payroll@merrowhale-people.example'),
        to: toLearner,
        sentAt: text('sent', 'Thursday 08:41'),
        subject: text('subject', 'Confirm your details before Friday’s pay run'),
        banner: externalBanner,
        body: [
          [text('greeting', 'Hello,')],
          [
            text('reason', 'Payslips have moved to our new People portal.'),
            text(
              'deadline',
              'Anyone who has not confirmed their details by 5pm today will be paid in the next run instead.',
            ),
          ],
          [
            text('ask', 'It takes about a minute:'),
            link(
              'link',
              'Confirm my details',
              'https://merrowhale-people.example/payslips/sign-in',
            ),
          ],
          [text('signoff', 'Thank you, The Payroll team')],
          [text('footer', 'Merrow Hale Ltd, Wellington Street, Leeds')],
        ],
      },
      signals: [
        {
          segment: 'from',
          kind: 'warning',
          cue: 'sender',
          title: 'The address is not a Merrow Hale one',
          why: 'Payroll writes from merrowhale.example. Adding a word, as in merrowhale-people.example, makes a completely different address that anyone can register.',
        },
        {
          segment: 'banner',
          kind: 'warning',
          cue: 'context',
          title: 'An internal team, marked as external',
          why: 'The mail system adds this banner when a message comes from outside. Your own payroll team would not normally trigger it.',
        },
        {
          segment: 'deadline',
          kind: 'warning',
          cue: 'pressure',
          title: 'A same-day deadline with your pay attached',
          why: 'The threat is small and believable, which is why it works. A real change to pay would be announced well ahead.',
        },
        {
          segment: 'link',
          kind: 'warning',
          cue: 'destination',
          title: 'The link goes to the same unfamiliar address',
          why: 'The button says nothing about where it leads. Hovering over it, or pressing and holding on a phone, shows the destination before you commit.',
        },
        {
          segment: 'greeting',
          kind: 'neutral',
          cue: 'context',
          title: 'A general greeting proves little',
          why: 'Plenty of genuine all-staff emails open this way, and many fraudulent ones use your name. Look for stronger evidence.',
        },
        {
          segment: 'footer',
          kind: 'neutral',
          cue: 'context',
          title: 'The office address is public',
          why: 'It is correct, but it is also on the company website. Accurate details are easy to copy.',
        },
      ],
      checks: [
        {
          id: 'directory',
          label: 'Look up Payroll in the staff directory',
          finding: 'Payroll: payroll@merrowhale.example, extension 4120.',
          decisive: true,
        },
        {
          id: 'intranet',
          label: 'Search the intranet for a new portal',
          finding:
            'Nothing about a People portal. The payroll page was updated last month and still points to the usual system.',
        },
      ],
      question: 'What do you do with it?',
      decisions: [
        {
          id: 'report',
          label: 'Use the Report button, then get on with your morning',
          quality: 'sound',
          outcome:
            'The message disappears from your inbox and the service desk gets a copy. They now know what to search for in everyone else’s.',
          feedback:
            'Reporting takes a few seconds and protects people who are about to open the same message. You do not need to be certain first.',
          next: { step: 'colleague' },
        },
        {
          id: 'reply',
          label: 'Reply and ask Payroll whether this is genuine before doing anything else',
          quality: 'partial',
          outcome:
            'A reply arrives within four minutes: “Yes, this is genuine. Please use the link as soon as you can.” You open it.',
          feedback:
            'Checking was the right instinct, but a reply goes back to whoever sent the message. Ask through a route you already trust, such as the staff directory.',
          next: { step: 'signin' },
        },
        {
          id: 'open',
          label: 'Open the link and judge the portal when you see it',
          quality: 'partial',
          outcome: 'A sign-in page opens in your browser. It has the Merrow Hale name at the top.',
          feedback:
            'By the time you are looking at a well-made copy, it is harder to say no. The email already held enough to decide.',
          next: { step: 'signin' },
        },
        {
          id: 'delete',
          label: 'Delete it. It looks wrong and you have a call to get to',
          quality: 'partial',
          outcome: 'It is gone from your inbox. It is still in everybody else’s.',
          feedback:
            'You protected yourself, but nobody else knows. Reporting takes the same effort as deleting and lets the service desk remove every copy.',
          next: { step: 'colleague' },
        },
      ],
    },
    signin: {
      at: '08:57',
      situation:
        'The page loads quickly and looks tidy. Keyring, the company password manager, normally fills in your work password for you.',
      surface: {
        type: 'browser',
        tab: 'People portal',
        address: text('address', 'https://merrowhale-people.example/payslips/sign-in'),
        brand: 'Merrow Hale',
        heading: text('heading', 'Sign in to the People portal'),
        body: [
          [text('intro', 'Use your normal work account to view and confirm your payslip details.')],
        ],
        fields: [
          text('email', 'Work email'),
          text('password', 'Password'),
          text('code', '6-digit code from your authenticator app'),
        ],
        action: text('submit', 'Sign in'),
        footnote: text('padlock', 'Your connection to this site is secure'),
        passwordManager: text('keyring', 'Keyring has no saved sign-in for this site'),
      },
      signals: [
        {
          segment: 'address',
          kind: 'warning',
          cue: 'destination',
          title: 'The address bar shows someone else’s site',
          why: 'Everything on the page can be copied except this. Your account lives on merrowhale.example, and this is not it.',
        },
        {
          segment: 'keyring',
          kind: 'warning',
          cue: 'context',
          title: 'Your password manager does not recognise the page',
          why: 'Keyring matches on the exact web address. When it stays quiet on a page it should know, believe it before you believe your eyes.',
        },
        {
          segment: 'code',
          kind: 'warning',
          cue: 'request',
          title: 'It wants your one-time code on the same page',
          why: 'A copied page can pass your password and code to the real site within seconds. The code only protects you if you type it in the right place.',
        },
        {
          segment: 'padlock',
          kind: 'neutral',
          cue: 'destination',
          title: 'Secure does not mean genuine',
          why: 'It means nobody can listen in between you and the site. It says nothing about who runs the site, and fraudulent pages have padlocks too.',
        },
      ],
      question: 'The page is waiting for you. What now?',
      decisions: [
        {
          id: 'close',
          label: 'Close the tab and report the original email',
          quality: 'sound',
          outcome:
            'You close the page without typing anything. The service desk replies to your report: you are the second person to flag it.',
          feedback:
            'Opening the page did not commit you to anything. Stopping before you typed is what mattered, and saying that you had clicked helps the service desk.',
          next: { step: 'colleague' },
        },
        {
          id: 'signin',
          label: 'Copy your password over from Keyring and sign in',
          quality: 'unsafe',
          outcome:
            'The page thanks you and says your details are confirmed. Then it sends you to the real Merrow Hale website.',
          feedback:
            'Copying the password across overrode the one tool that had noticed the problem. The tidy ending is deliberate, because it delays the moment you wonder about it.',
          next: { step: 'aftermath' },
        },
        {
          id: 'fake',
          label: 'Enter a made-up password to see how the page reacts',
          quality: 'partial',
          outcome:
            'It accepts the made-up password and thanks you, which settles the question. You report it.',
          feedback:
            'It worked as a test, but it told the sender that your address is live and that you open links. There was nothing left to learn that justified it.',
          next: { step: 'colleague' },
        },
      ],
    },
    aftermath: {
      at: '09:21',
      situation:
        'You are ten minutes into your call when your phone lights up twice. Your stomach drops a little.',
      surface: {
        type: 'phone',
        time: '09:21',
        date: 'Thursday 12 March',
        notifications: [
          {
            app: 'Authenticator',
            at: '09:19',
            title: text('signin', 'New sign-in to your work account'),
            body: [text('where', 'Rotterdam, Netherlands. Browser not seen before.')],
          },
          {
            app: 'Postroom',
            at: '09:20',
            title: text('rule', 'Inbox rule created'),
            body: [text('ruledetail', 'Messages containing “payroll” will be moved to Archive.')],
          },
        ],
      },
      signals: [
        {
          segment: 'where',
          kind: 'warning',
          cue: 'context',
          title: 'A sign-in from somewhere you are not',
          why: 'Somebody has used the password and code you entered. They are in your account now.',
        },
        {
          segment: 'rule',
          kind: 'warning',
          cue: 'process',
          title: 'A rule you did not make',
          why: 'Hiding messages about payroll stops you seeing the confirmation when your bank details are changed. New inbox rules are a common sign of a taken-over account.',
        },
      ],
      question: 'What do you do first?',
      decisions: [
        {
          id: 'call',
          label: 'Leave the call and ring the service desk',
          quality: 'sound',
          outcome:
            'You tell them exactly what you entered and when. They sign out every session, remove the rule and ask Payroll to hold any changes to your record.',
          feedback:
            'Speed matters more than having a good explanation. The service desk can end the intruder’s session, which a password change alone may not do.',
          next: { ending: 'recovered' },
        },
        {
          id: 'password',
          label: 'Change your password yourself and keep an eye on things',
          quality: 'partial',
          outcome:
            'Your new password works. The other session stays open, and the inbox rule keeps hiding messages until Payroll asks about your new bank details the following week.',
          feedback:
            'Changing it was worth doing, but somebody who is already signed in can stay signed in. The service desk has to know so they can close every door.',
          next: { ending: 'lingering' },
        },
        {
          id: 'wait',
          label: 'Finish the call, then look into it over lunch',
          quality: 'unsafe',
          outcome:
            'By lunchtime your payroll record has a new bank account, and 60 colleagues have received an email from your address.',
          feedback:
            'The first half hour is when most of the damage can still be stopped. Interrupting a meeting is always reasonable for this.',
          next: { ending: 'spread' },
        },
      ],
    },
    colleague: {
      at: '09:04',
      situation:
        'Before your call starts, Dele, who manages the operations team, messages you on Relay.',
      surface: {
        type: 'chat',
        app: 'Relay',
        contact: text(
          'contact',
          'Dele Adeyemi',
          'Operations manager, Merrow Hale. You message most days.',
        ),
        presence: text('presence', 'Available'),
        messages: [
          {
            from: 'them',
            author: 'Dele Adeyemi',
            at: '09:03',
            body: [[text('morning', 'Morning. Have you done the payroll thing yet?')]],
          },
          {
            from: 'them',
            author: 'Dele Adeyemi',
            at: '09:03',
            body: [
              [
                text('doing', 'I’m halfway through it now.'),
                text('sent', 'Sent it round the site teams as well so nobody misses it 👍'),
              ],
            ],
          },
        ],
      },
      signals: [
        {
          segment: 'doing',
          kind: 'warning',
          cue: 'context',
          title: 'He is about to enter his password',
          why: 'Halfway through could mean he has already typed it. He needs to know now, and to tell the service desk what he entered.',
        },
        {
          segment: 'sent',
          kind: 'warning',
          cue: 'context',
          title: 'It has been forwarded by someone people trust',
          why: 'Coming from Dele, the message no longer carries the external banner or the odd address. The site teams have lost their two best clues.',
        },
      ],
      question: 'What do you say to Dele?',
      decisions: [
        {
          id: 'stop',
          label: 'Ring him: stop, call the service desk, and warn the site teams',
          quality: 'sound',
          outcome:
            'He had typed his password but not the code. The service desk resets it within minutes, and he messages the site teams himself.',
          feedback:
            'A call gets through faster than a message, and it let Dele correct things himself. People are far more willing to own up when nobody makes them feel foolish.',
          next: { ending: 'contained' },
        },
        {
          id: 'hint',
          label: 'Message back that you thought it looked a bit off',
          quality: 'partial',
          outcome:
            'He reads it twenty minutes later. “Oh. I’ve already done it, should I be worried?”',
          feedback:
            'You raised it, but softly, and he had seconds to spare. When somebody is about to enter a password, say so plainly and use the quickest route.',
          next: { ending: 'delayed' },
        },
        {
          id: 'nothing',
          label: 'Leave it with the service desk. Dealing with this sort of email is their job',
          quality: 'partial',
          outcome:
            'The service desk removes the original email. They do not know about the copy Dele forwarded, and three people on the site teams use it.',
          feedback:
            'The service desk can only act on what it knows. The forwarded copy was something only you and Dele had seen.',
          next: { ending: 'delayed' },
        },
      ],
    },
  },
  endings: {
    contained: {
      tone: 'good',
      title: 'Stopped before it spread',
      summary:
        'One password was reset and nobody lost any pay. The service desk removed the email from 212 inboxes before most people had opened it.',
    },
    delayed: {
      tone: 'mixed',
      title: 'Contained, but later than it could have been',
      summary:
        'Four accounts had to be reset and Payroll spent Friday checking bank details by hand. You were not caught out, but others were.',
    },
    recovered: {
      tone: 'mixed',
      title: 'Caught within the hour',
      summary:
        'Your account was exposed for about 25 minutes. Because you rang straight away, nothing was changed and nobody else was affected.',
    },
    lingering: {
      tone: 'mixed',
      title: 'The door was left ajar',
      summary:
        'Your password was changed, but the intruder kept their session for five days. Payroll caught the new bank details when they rang to confirm them.',
    },
    spread: {
      tone: 'bad',
      title: 'One account became sixty emails',
      summary:
        'Your next pay was set to go to an account you do not own, and the email that went out under your name caught two more people.',
    },
  },
  takeaways: [
    'Open the sender’s full address before acting on anything about pay, passwords or accounts.',
    'If your password manager will not fill in a page it normally knows, stop there.',
    'Use the Report button rather than deleting, even when you are not sure.',
    'If you have entered a password somewhere you should not have, tell the service desk straight away.',
  ],
};
