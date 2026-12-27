import { text } from '../build';
import { externalBanner, toLearner } from '../organisation';
import type { Scenario } from '../types';

export const changedBankDetails: Scenario = {
  kind: 'scenario',
  id: 'changed-bank-details',
  title: 'New bank details',
  summary: 'A supplier you know well has changed banks, and an invoice is due today.',
  topic: 'fraud',
  level: 'intermediate',
  minutes: 5,
  focus: ['finance'],
  briefing:
    'You are covering supplier payments this week. Brackenfield Lifts has maintained your buildings for nine years, and its invoice 7741 for £18,640 goes out in today’s three o’clock payment run.',
  start: 'thread',
  steps: {
    thread: {
      at: '14:10',
      situation:
        'Graham Tully, who runs accounts at Brackenfield Lifts, has replied to the conversation you were having with him last week.',
      surface: {
        type: 'email',
        from: text('from', 'Graham Tully', 'graham.tully@brackenfleldlifts.example'),
        to: toLearner,
        sentAt: text('sent', 'Tuesday 14:02'),
        subject: text('subject', 'RE: Invoice 7741, February maintenance'),
        banner: externalBanner,
        body: [
          [text('greeting', 'Hi Jordan,')],
          [
            text('thanks', 'Thanks for confirming 7741 is in today’s run.'),
            text(
              'change',
              'We are moving banks this month, so please could you send it to the new account below. The old one closes on Friday.',
            ),
          ],
          [text('account', 'Brackenfield Lifts Ltd, sort code 00-00-00, account 12345678')],
          [
            text(
              'copy',
              'I have taken Priya off copy to save her inbox, as I know month end is busy for you all.',
            ),
          ],
          [
            text('phone', 'Any problems, my new direct line is 0113 496 0871.'),
            text('regards', 'Regards, Graham'),
          ],
        ],
        quoted: {
          header: 'On Thursday, Jordan Ellis wrote to Graham Tully, copying Priya Nair:',
          body: [
            [
              text(
                'history',
                'Hi Graham, all approved at our end. 7741 will go out with Tuesday’s payments. Jordan',
              ),
            ],
          ],
        },
      },
      signals: [
        {
          segment: 'from',
          kind: 'warning',
          cue: 'sender',
          title: 'One letter is different',
          why: 'The real address is at brackenfieldlifts. This one is at brackenfleldlifts, with an “l” where the “i” should be. It is very hard to see at reading speed.',
        },
        {
          segment: 'change',
          kind: 'warning',
          cue: 'request',
          title: 'A change of bank details by email',
          why: 'This is the most valuable sentence anyone can get you to act on. It needs checking every time, however ordinary it sounds.',
        },
        {
          segment: 'copy',
          kind: 'warning',
          cue: 'secrecy',
          title: 'Your finance manager has been removed',
          why: 'It is presented as a courtesy. It also removes the person most likely to ask a question.',
        },
        {
          segment: 'phone',
          kind: 'warning',
          cue: 'process',
          title: 'A new phone number, offered for checking',
          why: 'If you ring the number in the message, you reach whoever wrote the message.',
        },
        {
          segment: 'history',
          kind: 'neutral',
          cue: 'context',
          title: 'The earlier messages are real',
          why: 'Somebody has had access to one side of this conversation, probably Graham’s mailbox. A genuine thread does not make the newest message genuine.',
        },
      ],
      checks: [
        {
          id: 'compare',
          label: 'Compare the address with Graham’s last email',
          finding:
            'Last Thursday he wrote from graham.tully@brackenfieldlifts.example. Today it is graham.tully@brackenfleldlifts.example.',
          decisive: true,
        },
        {
          id: 'record',
          label: 'Open the supplier record',
          finding:
            'Brackenfield Lifts, main number 0113 496 0142. Bank details unchanged for nine years. Policy: confirm any change by phoning the number on this record, then get a second approver.',
        },
      ],
      question: 'The payment run is in 50 minutes. What do you do?',
      decisions: [
        {
          id: 'record-number',
          label: 'Ring the number on the supplier record. You have used it for years',
          quality: 'sound',
          outcome: 'The switchboard puts you straight through to Graham.',
          feedback:
            'The number came from your own records rather than from the message. That is what makes it a real check.',
          next: { step: 'graham' },
        },
        {
          id: 'email-number',
          label: 'Ring Graham on the direct line in his email to confirm the new account',
          quality: 'partial',
          outcome: 'Somebody picks up on the second ring, sounding friendly and unhurried.',
          feedback:
            'The number came from the message you were trying to check, so it could only ever confirm what the message said.',
          next: { step: 'impostor' },
        },
        {
          id: 'letter',
          label: 'Ask him to send the change on headed paper',
          quality: 'partial',
          outcome: 'A letter arrives as a PDF eleven minutes later. It looks exactly right.',
          feedback:
            'Paperwork feels official, but a letterhead takes minutes to copy. It asked the same person to vouch for themselves.',
          next: { step: 'letter' },
        },
        {
          id: 'pay',
          label: 'Update the record so that the payment makes the three o’clock run',
          quality: 'unsafe',
          outcome: '£18,640 leaves at three. Nothing seems wrong for six days.',
          feedback:
            'It read like routine admin in a conversation you recognised. That is how this kind of fraud usually succeeds: nothing about it feels like an attack.',
          next: { step: 'recall' },
        },
      ],
    },
    letter: {
      at: '14:33',
      situation: 'The letter is attached, along with a new reason to hurry.',
      surface: {
        type: 'email',
        from: text('from', 'Graham Tully', 'graham.tully@brackenfleldlifts.example'),
        to: toLearner,
        sentAt: text('sent', 'Tuesday 14:31'),
        subject: text('subject', 'RE: RE: Invoice 7741, February maintenance'),
        banner: externalBanner,
        body: [
          [text('greeting', 'Hi Jordan,')],
          [text('attached', 'No problem at all, letter attached and signed by our director.')],
          [
            text(
              'pressure',
              'One thing to flag: our system puts accounts on stop if they are not settled by close of play, and I would hate for Thursday’s lift inspection to be cancelled over this.',
            ),
          ],
          [text('regards', 'Regards, Graham')],
        ],
        attachments: [text('file', 'Change of bank details.pdf', 'PDF document, 214 KB')],
      },
      signals: [
        {
          segment: 'from',
          kind: 'warning',
          cue: 'sender',
          title: 'The same altered address',
          why: 'Still brackenfleldlifts. Nothing about the sender has been confirmed since the first message.',
        },
        {
          segment: 'pressure',
          kind: 'warning',
          cue: 'pressure',
          title: 'A consequence that was not there before',
          why: 'You asked for proof and got a deadline. Notice when the reason to hurry changes after you hesitate.',
        },
        {
          segment: 'file',
          kind: 'neutral',
          cue: 'request',
          title: 'The letter adds nothing new',
          why: 'It repeats the same claim in a smarter font. Only a conversation with someone you can identify would change the picture.',
        },
      ],
      question: 'It is now 14:33. What next?',
      decisions: [
        {
          id: 'priya',
          label: 'Take the letter to Priya for a second approval before the run',
          quality: 'partial',
          outcome:
            'Priya asks one question: “Who have you spoken to?” She finds the number on the supplier record and you ring it together.',
          feedback:
            'Involving Priya saved this one. A second approver only helps if somebody has made the check, and on a busier day she might have assumed that you had.',
          next: { step: 'graham' },
        },
        {
          id: 'call',
          label: 'Ring the number on the supplier record',
          quality: 'sound',
          outcome: 'The switchboard puts you through to Graham, who sounds puzzled.',
          feedback:
            'It is never too late to make the check that settles it. A late payment is easier to fix than a misdirected one.',
          next: { step: 'graham' },
        },
        {
          id: 'pay',
          label: 'Approve it, now that there is a signed letter on file',
          quality: 'unsafe',
          outcome: '£18,640 leaves at three. Nothing seems wrong for six days.',
          feedback:
            'The letter gave you something to point to, but it came from the same unverified sender as everything else.',
          next: { step: 'recall' },
        },
      ],
    },
    impostor: {
      at: '14:16',
      situation: 'You have rung the direct line from the email.',
      surface: {
        type: 'call',
        direction: 'outgoing',
        caller: text('caller', 'Brackenfield Lifts', 'Name entered by you when you dialled'),
        number: text('number', '0113 496 0871'),
        lines: [
          { speaker: 'them', said: text('hello', 'Brackenfield accounts, Mark speaking.') },
          {
            speaker: 'me',
            said: text('me1', 'Hi, is Graham there? It’s about the new bank details.'),
          },
          {
            speaker: 'them',
            said: text(
              'away',
              'Graham’s just stepped out, but I sit next to him. Invoice 7741, isn’t it?',
            ),
          },
          {
            speaker: 'them',
            said: text(
              'confirm',
              'I can confirm the new account ends 5678. Shall I stay on while you change it?',
            ),
          },
        ],
      },
      signals: [
        {
          segment: 'number',
          kind: 'warning',
          cue: 'sender',
          title: 'The number came from the email',
          why: 'You are checking the message with the people who sent it, so whatever they confirm counts for nothing.',
        },
        {
          segment: 'away',
          kind: 'warning',
          cue: 'context',
          title: 'Graham is unavailable, but his details are to hand',
          why: 'Knowing the invoice number feels like proof. It was in the thread they already have.',
        },
        {
          segment: 'confirm',
          kind: 'warning',
          cue: 'pressure',
          title: 'Offering to wait while you do it',
          why: 'Keeping you on the line leaves no gap in which to think or ask someone.',
        },
      ],
      checks: [
        {
          id: 'record',
          label: 'Open the supplier record',
          finding: 'Brackenfield Lifts, main number 0113 496 0142. No other numbers listed.',
          decisive: true,
        },
      ],
      question: 'Mark is waiting. What do you say?',
      decisions: [
        {
          id: 'ring-off',
          label: 'Hang up and ring the number on the supplier record',
          quality: 'sound',
          outcome: 'This time you reach the switchboard, and then Graham himself.',
          feedback:
            'You did not need to win an argument or prove anything. Ending the call politely and starting again from a trusted number is enough.',
          next: { step: 'graham' },
        },
        {
          id: 'accept',
          label: 'Make the change while he stays on the line',
          quality: 'unsafe',
          outcome: '£18,640 leaves at three. Nothing seems wrong for six days.',
          feedback:
            'The call felt like a second source, but it was the first one again. Mark knew the invoice number and the account because both were in the emails.',
          next: { step: 'recall' },
        },
        {
          id: 'graham-back',
          label: 'Ask for Graham to ring you when he is back at his desk',
          quality: 'partial',
          outcome:
            '“Graham” rings at 14:40 and sounds nothing like the man you remember. You look up the switchboard number and ring that.',
          feedback:
            'You slowed things down, which helped. A call coming in to you proves very little, so it is better to make the call yourself.',
          next: { step: 'graham' },
        },
      ],
    },
    graham: {
      at: '14:45',
      situation: 'You are speaking to the real Graham, on the number you have always had.',
      surface: {
        type: 'call',
        direction: 'outgoing',
        caller: text('caller', 'Brackenfield Lifts', 'Saved contact, matches the supplier record'),
        number: text('number', '0113 496 0142'),
        lines: [
          {
            speaker: 'me',
            said: text('me1', 'Just checking your new bank details before I pay 7741.'),
          },
          {
            speaker: 'them',
            said: text('news', 'New details? We haven’t changed anything, Jordan.'),
          },
          {
            speaker: 'them',
            said: text(
              'others',
              'You’re the second customer to ask me that today. What have you been sent?',
            ),
          },
        ],
      },
      signals: [
        {
          segment: 'number',
          kind: 'reassurance',
          cue: 'sender',
          title: 'A number you already held',
          why: 'It has been on your supplier record for nine years. Nobody in the email conversation could have changed it.',
        },
        {
          segment: 'others',
          kind: 'reassurance',
          cue: 'context',
          title: 'He is asking questions, not giving instructions',
          why: 'The real Graham has no interest in you doing anything quickly.',
        },
      ],
      question: 'You have your answer. What do you do before the three o’clock run?',
      decisions: [
        {
          id: 'report',
          label: 'Tell Priya and the service desk, then pay the usual account',
          quality: 'sound',
          outcome:
            'Priya puts a hold on changes to supplier records. The service desk blocks the altered address and finds that two colleagues had received messages from it.',
          feedback:
            'The attempt was real even though it failed. Reporting it protected the next person in the queue, and Brackenfield still got paid on time.',
          next: { ending: 'stopped' },
        },
        {
          id: 'delete',
          label: 'Delete the email and pay the invoice as normal',
          quality: 'partial',
          outcome:
            'Your invoice is paid correctly. On Thursday a colleague in the Sheffield office receives the same email about a different invoice.',
          feedback:
            'You handled your part well. Nobody else knew to look out for it, and attempts like this are rarely sent to one person.',
          next: { ending: 'unreported' },
        },
        {
          id: 'play-along',
          label: 'Reply to the fake Graham and keep him talking to waste his time',
          quality: 'partial',
          outcome:
            'He works out what is happening within two messages and goes quiet. The service desk later asks why you kept writing.',
          feedback:
            'It is tempting, but it tells them what gave them away and confirms who handles payments. Leave any contact to the people investigating.',
          next: { ending: 'unreported' },
        },
      ],
    },
    recall: {
      at: 'Monday 09:30',
      situation: 'Six days after the payment, your desk phone rings.',
      surface: {
        type: 'call',
        direction: 'incoming',
        caller: text('caller', 'Brackenfield Lifts', 'Saved contact, matches the supplier record'),
        number: text('number', '0113 496 0142'),
        lines: [
          { speaker: 'them', said: text('hello', 'Morning Jordan, it’s Graham.') },
          {
            speaker: 'them',
            said: text('unpaid', 'I can’t see 7741 on our side. Did it make last week’s run?'),
          },
          {
            speaker: 'me',
            said: text('me1', 'It did. I sent it to the new account, as you asked.'),
          },
          { speaker: 'them', said: text('account', 'What new account?') },
        ],
      },
      signals: [
        {
          segment: 'number',
          kind: 'reassurance',
          cue: 'sender',
          title: 'This is the real supplier',
          why: 'The call matches the number on your record. He is asking about a payment rather than for one, and he does not know about any new account.',
        },
      ],
      question: 'What is the first thing you do?',
      decisions: [
        {
          id: 'bank',
          label: 'Ring the bank’s fraud team, then tell Priya',
          quality: 'sound',
          outcome:
            'The bank contacts the receiving bank within the hour. Part of the money is still there and is frozen.',
          feedback:
            'The bank is the only one who can stop money moving, so it goes first. Everything else can wait an hour.',
          next: { ending: 'part-recovered' },
        },
        {
          id: 'investigate',
          label: 'Go back through the emails so that you can explain what happened',
          quality: 'partial',
          outcome:
            'It takes until lunchtime to piece together. By the time the bank is told, the account has been emptied.',
          feedback:
            'Wanting to understand it is natural, and the explanation will be needed later. Every hour before the bank knows makes recovery less likely.',
          next: { ending: 'lost' },
        },
        {
          id: 'email-them',
          label: 'Email the new address and ask for the payment to be returned',
          quality: 'unsafe',
          outcome: 'There is no reply. By the afternoon the account has been emptied.',
          feedback:
            'This tells the people holding the money that you have noticed, and gives them a reason to move it faster.',
          next: { ending: 'lost' },
        },
      ],
    },
  },
  endings: {
    stopped: {
      tone: 'good',
      title: 'The money went where it was meant to',
      summary:
        'Invoice 7741 was paid on time to the account Brackenfield has always used. Your report also led Brackenfield to a compromised mailbox on its own side.',
    },
    unreported: {
      tone: 'mixed',
      title: 'Your payment was safe, but the attempt carried on',
      summary:
        'You did not lose any money. The same people tried two of your colleagues that week, and neither had been warned.',
    },
    'part-recovered': {
      tone: 'mixed',
      title: 'Some of it came back',
      summary:
        '£11,200 of the £18,640 was frozen and returned. Merrow Hale still owed Brackenfield the full invoice.',
    },
    lost: {
      tone: 'bad',
      title: 'The payment could not be recovered',
      summary:
        '£18,640 was moved through several accounts and withdrawn. Merrow Hale still owed Brackenfield the full invoice.',
    },
  },
  takeaways: [
    'Confirm any change of bank details by phone, using a number you already had.',
    'A real email thread can carry a false message. Check the address on the newest one.',
    'Notice when somebody has been dropped from the conversation, and add them back.',
    'If money has already gone, ring the bank before you do anything else.',
  ],
};
