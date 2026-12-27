import { text } from '../build';
import type { Scenario } from '../types';

export const serviceDeskCall: Scenario = {
  kind: 'scenario',
  id: 'service-desk-call',
  title: 'Two calls from IT',
  summary: 'The service desk rings about your slow laptop. Later that day, it rings again.',
  topic: 'fraud',
  level: 'intermediate',
  minutes: 4,
  focus: ['everyone'],
  briefing:
    'Your laptop has been slow for a week. Yesterday you raised a ticket on the service desk portal, and you would very much like it fixed.',
  start: 'first',
  steps: {
    first: {
      at: '10:20',
      situation: 'Your desk phone rings. The display shows an internal extension.',
      surface: {
        type: 'call',
        direction: 'incoming',
        caller: text('caller', 'Service desk', 'Internal call'),
        number: text('number', 'Extension 4400'),
        lines: [
          {
            speaker: 'them',
            said: text('intro', 'Hi Jordan, it’s Aisha on the service desk.'),
          },
          {
            speaker: 'them',
            said: text(
              'ticket',
              'I’ve got your ticket from yesterday, 58213, about the laptop. Is now a good time?',
            ),
          },
          {
            speaker: 'them',
            said: text(
              'ask',
              'If you open the Service Desk app and choose “Share my screen”, I can take a look while you watch.',
            ),
          },
        ],
      },
      signals: [
        {
          segment: 'number',
          kind: 'reassurance',
          cue: 'sender',
          title: 'An internal extension you can check',
          why: 'Caller display can be faked on outside calls, so it is not proof alone. It does match the number in the directory.',
        },
        {
          segment: 'ticket',
          kind: 'reassurance',
          cue: 'context',
          title: 'She quotes a ticket that you raised',
          why: 'You were expecting this call, and the reference is something you can look up in the portal.',
        },
        {
          segment: 'ask',
          kind: 'reassurance',
          cue: 'process',
          title: 'She uses the company’s own app',
          why: 'You start the session and you can see what she does. She has not asked for a password, a code or a download.',
        },
      ],
      checks: [
        {
          id: 'portal',
          label: 'Look up ticket 58213 in the portal',
          finding:
            '58213: Laptop slow to start. Raised by you yesterday at 15:12. Assigned to Aisha Khan.',
          decisive: true,
        },
        {
          id: 'directory',
          label: 'Look up extension 4400',
          finding: 'Extension 4400: IT service desk.',
        },
      ],
      question: 'Aisha is waiting. How do you respond?',
      decisions: [
        {
          id: 'share',
          label: 'Match the ticket in the portal, then share your screen',
          quality: 'sound',
          outcome:
            'Aisha clears some old software and frees up space. She says the ticket will close by itself tomorrow.',
          feedback:
            'You spent ten seconds confirming the ticket and then let her help. Good security includes accepting genuine support.',
          next: { step: 'second' },
        },
        {
          id: 'refuse',
          label: 'Say you do not take IT calls you have not booked, and hang up',
          quality: 'partial',
          outcome:
            'Aisha messages you on Relay with a link to the ticket, and you start again. It takes half an hour longer than it needed to.',
          feedback:
            'No harm was done, but this was a real colleague helping with something you had asked for. You had an easy way to check.',
          next: { step: 'second' },
        },
        {
          id: 'password',
          label: 'Offer her your password so that she can fix it while you are in a meeting',
          quality: 'unsafe',
          outcome:
            'Aisha stops you. “Please don’t tell me that. I’d have to reset it.” She does the work with you on screen.',
          feedback:
            'It was kindly meant, and Aisha did the right thing. Your password lets anyone act as you, so it stays with you even when the person asking is genuine.',
          next: { step: 'second' },
        },
      ],
    },
    second: {
      at: '14:35',
      situation: 'Your mobile rings. The laptop has been behaving itself since this morning.',
      surface: {
        type: 'call',
        direction: 'incoming',
        caller: text('caller', 'Unknown caller', 'Not in your contacts'),
        number: text('number', '020 7946 0312'),
        lines: [
          {
            speaker: 'them',
            said: text(
              'intro',
              'Hi, is that Jordan? It’s Ryan from IT, I’m following up on your laptop.',
            ),
          },
          {
            speaker: 'them',
            said: text(
              'problem',
              'We found something nasty on it this morning. It’s sending data out as we speak.',
            ),
          },
          {
            speaker: 'them',
            said: text('site', 'Go to helpdesk-connect dot example and run the tool there.'),
          },
          {
            speaker: 'them',
            said: text('code', 'It’ll give you a nine-digit code. Just read that out to me.'),
          },
        ],
      },
      signals: [
        {
          segment: 'number',
          kind: 'warning',
          cue: 'sender',
          title: 'An outside number calling your mobile',
          why: 'This morning the service desk rang your desk phone from an internal extension.',
        },
        {
          segment: 'problem',
          kind: 'warning',
          cue: 'pressure',
          title: 'An emergency you cannot see',
          why: 'It is alarming, vague and happening right now. It also contradicts this morning, when Aisha found nothing of the kind.',
        },
        {
          segment: 'site',
          kind: 'warning',
          cue: 'process',
          title: 'A download from an unfamiliar site',
          why: 'The company already has an app for this. A tool from anywhere else would give the caller control of your laptop.',
        },
        {
          segment: 'code',
          kind: 'warning',
          cue: 'request',
          title: 'Reading out a code',
          why: 'The code is what connects them. Anyone asking you to read one aloud is asking to be let in.',
        },
        {
          segment: 'intro',
          kind: 'neutral',
          cue: 'context',
          title: 'He knows about your laptop',
          why: 'He may have guessed, as most people have a laptop that has recently given them trouble. Notice that he did not quote a ticket.',
        },
      ],
      checks: [
        {
          id: 'portal',
          label: 'Look at ticket 58213 in the portal',
          finding: 'Resolved this morning by Aisha Khan. No follow-up scheduled.',
          decisive: true,
        },
        {
          id: 'directory',
          label: 'Search the directory for Ryan in IT',
          finding: 'No matches.',
        },
      ],
      question: 'Ryan sounds worried. What do you do?',
      decisions: [
        {
          id: 'callback',
          label: 'Say you will ring back through extension 4400, and hang up',
          quality: 'sound',
          outcome: '“There isn’t time for that,” he says as you put the phone down.',
          feedback:
            'A genuine colleague will never mind being rung back. You do not have to work out whether he is lying, only to use a route you trust.',
          next: { step: 'after' },
        },
        {
          id: 'ticket',
          label: 'Ask him for the ticket number',
          quality: 'partial',
          outcome:
            '“It’s an emergency, there isn’t one yet.” He asks you to hurry. You decide you have heard enough and hang up.',
          feedback:
            'It was a good question, and his answer told you a lot. The risk is in staying on the line, because he will have practised the conversation and you have not.',
          next: { step: 'after' },
        },
        {
          id: 'install',
          label: 'Run the tool. If your data really is leaking, every minute counts',
          quality: 'unsafe',
          outcome:
            'Your pointer starts moving by itself. He asks you to leave the laptop open while he “cleans it up”.',
          feedback:
            'The urgency was invented to get you past your doubts. If something really is wrong, ringing the desk is also the fastest way to fix it.',
          next: { step: 'control' },
        },
      ],
    },
    after: {
      at: '14:41',
      situation:
        'You have hung up. A message from Priya appears. She is at the next desk, with her mobile to her ear.',
      surface: {
        type: 'chat',
        app: 'Relay',
        contact: text(
          'contact',
          'Priya Nair',
          'Finance manager, Merrow Hale. Sits at the next desk.',
        ),
        presence: text('presence', 'In a call'),
        messages: [
          {
            from: 'them',
            author: 'Priya Nair',
            at: '14:41',
            body: [
              [
                text('question', 'Is there something going round?'),
                text('same', 'I’ve got IT on my mobile saying my laptop is infected.'),
              ],
            ],
          },
          {
            from: 'them',
            author: 'Priya Nair',
            at: '14:41',
            body: [[text('typing', 'He wants me to download something')]],
          },
        ],
      },
      signals: [
        {
          segment: 'same',
          kind: 'warning',
          cue: 'context',
          title: 'The same story, one desk along',
          why: 'He is working through a list. Your finance manager’s laptop would be worth more to him than yours.',
        },
        {
          segment: 'typing',
          kind: 'warning',
          cue: 'request',
          title: 'She is one step from giving him control',
          why: 'There is still time to stop it, but not much.',
        },
      ],
      question: 'What do you do?',
      decisions: [
        {
          id: 'tell',
          label: 'Tell her out loud to hang up, then ring extension 4400',
          quality: 'sound',
          outcome:
            'She hangs up mid-sentence. The service desk warns the whole office within ten minutes and blocks the site.',
          feedback:
            'You used the fastest route to Priya, and then the one that reaches everybody else.',
          next: { ending: 'warned' },
        },
        {
          id: 'reply',
          label: 'Reply on Relay that you had the same call and hung up',
          quality: 'partial',
          outcome:
            'She sees it and hangs up. Neither of you mentions it to the service desk, and he moves on to the Sheffield office.',
          feedback:
            'You helped Priya, but the calls carried on. The service desk can only warn people about what it has been told.',
          next: { ending: 'moved-on' },
        },
        {
          id: 'mind',
          label: 'Leave her to judge it for herself, as she is senior to you',
          quality: 'unsafe',
          outcome:
            'She downloads the tool, and then has second thoughts at the code. She asks why you did not say anything.',
          feedback:
            'Seniority does not protect anyone from a well-practised call. A few words from somebody who had just heard it would have.',
          next: { ending: 'moved-on' },
        },
      ],
    },
    control: {
      at: '14:44',
      situation:
        'Someone else is moving your pointer. A finance folder opens. Ryan is still talking, quite calmly.',
      surface: {
        type: 'call',
        direction: 'incoming',
        caller: text('caller', 'Unknown caller', 'Not in your contacts'),
        number: text('number', '020 7946 0312'),
        lines: [
          {
            speaker: 'them',
            said: text('calm', 'That’s great, I can see it now. Lots of bad files on here.'),
          },
          {
            speaker: 'them',
            said: text(
              'stay',
              'Don’t touch anything and don’t shut the lid, or you’ll lose your work.',
            ),
          },
          {
            speaker: 'them',
            said: text(
              'approve',
              'You might get a prompt on your phone. That’s me, just approve it.',
            ),
          },
        ],
      },
      signals: [
        {
          segment: 'stay',
          kind: 'warning',
          cue: 'pressure',
          title: 'He is asking you not to do what would stop him',
          why: 'Disconnecting ends his access. The threat about losing work is there to keep the connection open.',
        },
        {
          segment: 'approve',
          kind: 'warning',
          cue: 'request',
          title: 'Now he wants your sign-in as well',
          why: 'Approving a prompt would let him back in long after the call ends.',
        },
      ],
      question: 'What do you do?',
      decisions: [
        {
          id: 'disconnect',
          label: 'Turn off Wi-Fi, hang up, and ring extension 4400 from your desk phone',
          quality: 'sound',
          outcome:
            'The pointer stops. The service desk collects your laptop and resets your account while you wait.',
          feedback:
            'Cutting the connection took one second and ended his access. Leaving the laptop switched on lets the service desk see what he did.',
          next: { ending: 'cut-off' },
        },
        {
          id: 'watch',
          label: 'Keep watching so that you can tell the service desk what he did',
          quality: 'unsafe',
          outcome:
            'In four minutes he copies two folders and opens your email. You have a very accurate list of what was taken.',
          feedback:
            'The service desk can find out what happened from its records. It cannot undo what happens while you watch.',
          next: { ending: 'taken' },
        },
        {
          id: 'confront',
          label: 'Tell him you know this is a scam and that you are reporting him',
          quality: 'partial',
          outcome: 'He copies what he can while you talk. Then the line goes dead.',
          feedback:
            'Your judgement was right, but you warned him before you stopped him. Disconnect first and say nothing.',
          next: { ending: 'taken' },
        },
      ],
    },
  },
  endings: {
    warned: {
      variants: [
        {
          after: ['first/password'],
          tone: 'mixed',
          title: 'The office was warned, but you had offered your password',
          summary:
            'The second caller got nowhere. Aisha refused your password that morning, and somebody like Ryan would have written it down.',
        },
      ],
      tone: 'good',
      title: 'One helpful call and one that got nowhere',
      summary:
        'Your laptop was fixed by the people who should have fixed it. The second caller rang nine others that afternoon, all of whom had already been warned.',
    },
    'moved-on': {
      tone: 'mixed',
      title: 'You were fine, but the calls carried on',
      summary:
        'Nobody at your bank of desks was caught. The service desk found out the next morning, from somebody in Sheffield who was.',
    },
    'cut-off': {
      tone: 'mixed',
      title: 'A close call, cut short',
      summary:
        'He had control for less than two minutes. Your laptop was rebuilt and nothing was confirmed as taken.',
    },
    taken: {
      tone: 'bad',
      title: 'Two folders left the building',
      summary:
        'One of them held supplier contracts. Merrow Hale had to write to nineteen suppliers to explain what had happened.',
    },
  },
  takeaways: [
    'A genuine caller will be happy for you to ring back on a number you look up yourself.',
    'Only start remote support from the company’s own app, for a ticket you recognise.',
    'Never read out a code or approve a prompt for someone on the phone.',
    'If someone has control of your laptop, disconnect it from the network and then call for help.',
  ],
};
