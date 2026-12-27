import { text } from '../build';
import type { Scenario } from '../types';

export const hotelWifi: Scenario = {
  kind: 'scenario',
  id: 'hotel-wifi',
  title: 'The hotel Wi-Fi',
  summary: 'One night away, a report to finish and a connection that wants a few things from you.',
  topic: 'places',
  level: 'intermediate',
  minutes: 4,
  focus: ['premises'],
  briefing:
    'You are staying overnight in Newcastle before a site handover. You need an hour online to finish a report, and the mobile signal in the building is poor.',
  start: 'portal',
  steps: {
    portal: {
      at: '19:10',
      situation:
        'The card on the desk says to join the network called “Quayside Guest”. When you do, this page appears.',
      surface: {
        type: 'browser',
        tab: 'Welcome',
        address: text('address', 'https://wifi.quaysidehotel.example/welcome'),
        brand: 'Quayside Hotel',
        heading: text('heading', 'Guest Wi-Fi'),
        body: [
          [
            text(
              'intro',
              'Please enter your room number and surname to connect. Wi-Fi is included in your stay.',
            ),
          ],
        ],
        fields: [text('room', 'Room number'), text('surname', 'Surname')],
        action: text('submit', 'Connect'),
        footnote: text('help', 'Need help? Dial 0 for reception.'),
      },
      signals: [
        {
          segment: 'address',
          kind: 'reassurance',
          cue: 'destination',
          title: 'The hotel’s own address',
          why: 'It matches the website you booked through and the network name printed on the card in your room.',
        },
        {
          segment: 'room',
          kind: 'reassurance',
          cue: 'request',
          title: 'It asks only for what the hotel already knows',
          why: 'A room number and surname are enough to check that you are a guest. There is no password, payment or email address involved.',
        },
        {
          segment: 'help',
          kind: 'reassurance',
          cue: 'process',
          title: 'You can ask a person',
          why: 'Reception can confirm the network name in a few seconds.',
        },
      ],
      question: 'Do you use it?',
      decisions: [
        {
          id: 'connect',
          label: 'Connect, then turn on the company VPN',
          quality: 'sound',
          outcome: 'You are online within a minute. The VPN connects and your files appear.',
          feedback:
            'It was an ordinary sign-in page asking for ordinary things. Public Wi-Fi is usable, and the VPN is there if your organisation provides one.',
          next: { step: 'update' },
        },
        {
          id: 'other',
          label: 'Look for a network that does not ask for any details',
          quality: 'unsafe',
          outcome:
            'You find one called “Quayside_Free” with a stronger signal. It connects straight away, with no questions.',
          feedback:
            'It felt more private, but anyone can create a network and call it whatever they like. The one printed on the card was the one the hotel actually runs.',
          next: { step: 'update' },
        },
        {
          id: 'avoid',
          label: 'Avoid hotel Wi-Fi altogether and leave the report until tomorrow',
          quality: 'partial',
          outcome:
            'You get as far as you can offline. By half past seven you need to look something up, so you connect after all.',
          feedback:
            'Nothing went wrong, but nothing about this page was wrong either. Using your phone as a hotspot is a good alternative when you have signal.',
          next: { step: 'update' },
        },
      ],
    },
    update: {
      at: '19:32',
      situation:
        'You search for a building regulation and open the third result. The page fades out behind this.',
      surface: {
        type: 'browser',
        tab: 'Update required',
        address: text('address', 'https://regs-library.example/part-b/stairs'),
        brand: 'Browser update',
        heading: text('heading', 'Your browser is out of date'),
        body: [
          [
            text('warning', 'This version is no longer safe to use.'),
            text('block', 'Install the critical update to continue to this page.'),
          ],
          [text('file', 'browser_update_1.4.exe, 3.2 MB')],
        ],
        action: text('submit', 'Update now'),
      },
      signals: [
        {
          segment: 'address',
          kind: 'warning',
          cue: 'destination',
          title: 'A website cannot update your browser',
          why: 'The address bar still shows the regulations site. Real updates come from the browser’s own menu or from your IT team, never from a page you are visiting.',
        },
        {
          segment: 'block',
          kind: 'warning',
          cue: 'pressure',
          title: 'You cannot continue until you agree',
          why: 'It holds back the thing you came for. The site may be quite genuine and have been tampered with.',
        },
        {
          segment: 'file',
          kind: 'warning',
          cue: 'request',
          title: 'A program to download',
          why: 'Browsers update themselves quietly in the background. They do not ask you to run a file.',
        },
      ],
      checks: [
        {
          id: 'browser',
          label: 'Check for updates in the browser’s own menu',
          finding: '“Your browser is up to date. Managed by Merrow Hale.”',
          decisive: true,
        },
      ],
      question: 'You need that page. What do you do?',
      decisions: [
        {
          id: 'close',
          label: 'Close the tab, report the site, and look for the regulation elsewhere',
          quality: 'sound',
          outcome:
            'The official version is the second result. You have what you need by twenty to eight.',
          feedback:
            'Your browser had already told you that it was up to date. Reporting it lets the service desk block the page for everybody else.',
          next: { step: 'lounge' },
        },
        {
          id: 'install',
          label: 'Install it, since updates should not be put off',
          quality: 'unsafe',
          outcome:
            'A progress bar fills and the page appears. Your laptop’s fan starts running and does not stop.',
          feedback:
            'The advice you were following is good, and that is what they were counting on. Updates are only worth having when they come from the right place.',
          next: { step: 'infected' },
        },
        {
          id: 'dismiss',
          label: 'Close the message and carry on reading the page behind it',
          quality: 'partial',
          outcome:
            'It comes back twice. You read what you need in between, and nobody else is told about it.',
          feedback:
            'Not installing it was the important part. The page has been tampered with, though, so it is better to leave it and tell somebody.',
          next: { step: 'lounge' },
        },
      ],
    },
    infected: {
      at: '19:44',
      situation: 'Something is not right with the laptop.',
      surface: {
        type: 'phone',
        time: '19:44',
        date: 'Tuesday 24 March',
        notifications: [
          {
            app: 'Relay',
            at: '19:43',
            title: text('desk', 'Merrow Hale service desk'),
            body: [
              text('alert', 'We’ve had an alert from your laptop. Are you using it at the moment?'),
              text('ring', 'Please ring us on the number on the intranet, 0113 496 0440.'),
            ],
          },
        ],
      },
      signals: [
        {
          segment: 'ring',
          kind: 'reassurance',
          cue: 'process',
          title: 'They ask you to ring a number you can check',
          why: 'It arrived in Relay, from inside the company. It matches the published number and does not ask for anything else.',
        },
      ],
      question: 'What do you do?',
      decisions: [
        {
          id: 'ring',
          label: 'Disconnect the Wi-Fi, ring the number and tell them what you installed',
          quality: 'sound',
          outcome:
            'They isolate the laptop and have a replacement at the site by morning. The report is safe in Cabinet.',
          feedback:
            'You acted straight away and told them the exact cause. That turned a possible incident into a spare laptop.',
          next: { ending: 'replaced' },
        },
        {
          id: 'finish',
          label: 'Reply that you will ring once you have finished the report',
          quality: 'unsafe',
          outcome:
            'You finish at nine. By then the service desk has disabled your account, and has been trying to reach you.',
          feedback:
            'The report could have waited, but the laptop could not. Whatever was installed had another hour and a quarter to work.',
          next: { ending: 'spread' },
        },
      ],
    },
    lounge: {
      at: '20:15',
      situation:
        'You move down to the lounge, where it is warmer. Dele rings about cover for a colleague who is off sick.',
      surface: {
        type: 'scene',
        place: 'Quayside Hotel lounge',
        plan: 'lounge',
        observations: [
          text('screen', 'Your laptop is open at a list of staff and their absence dates'),
          text('behind', 'Two people have sat down at the table behind you'),
          text('lanyard', 'One of them is wearing a lanyard from tomorrow’s handover'),
          text('quiet', 'The room is quiet enough to hear the coffee machine'),
          text('lifts', 'The lifts are by the door, and your room is two floors up'),
        ],
      },
      signals: [
        {
          segment: 'screen',
          kind: 'warning',
          cue: 'exposure',
          title: 'Your screen is facing the room',
          why: 'A list of names and absence dates can be read in a couple of seconds, or photographed in one.',
        },
        {
          segment: 'lanyard',
          kind: 'warning',
          cue: 'context',
          title: 'These are not strangers',
          why: 'People at the same hotel are often there for the same reason as you. They may know who you are talking about.',
        },
        {
          segment: 'quiet',
          kind: 'warning',
          cue: 'exposure',
          title: 'Everyone can hear you',
          why: 'Leaving out the surname does not help much when the listener works with the same people.',
        },
      ],
      question: 'Dele is waiting for you to answer. What do you do?',
      decisions: [
        {
          id: 'move',
          label: 'Ask him to hold, lock the laptop and go back up to your room',
          quality: 'sound',
          outcome:
            'It takes two minutes. You have the whole conversation without lowering your voice.',
          feedback:
            'Moving dealt with the screen and the conversation at the same time. Nobody has ever objected to “let me find somewhere quieter”.',
          next: { ending: 'private' },
        },
        {
          id: 'whisper',
          label: 'Tilt the screen down, keep your voice low and leave out the name',
          quality: 'partial',
          outcome:
            'You manage it, more or less. At breakfast, someone with a lanyard asks if your colleague is all right.',
          feedback:
            'It was better than carrying on as normal. In a quiet room a lowered voice draws attention, and the details were enough without the name.',
          next: { ending: 'overheard' },
        },
        {
          id: 'carry-on',
          label: 'Carry on with the call where you are',
          quality: 'unsafe',
          outcome: 'At breakfast, someone with a lanyard asks if your colleague is all right.',
          feedback:
            'Most people would not be interested. It only took one, and there was a clue about who they were.',
          next: { ending: 'overheard' },
        },
      ],
    },
  },
  endings: {
    private: {
      variants: [
        {
          after: ['portal/other'],
          tone: 'mixed',
          title: 'A private call, on somebody else’s network',
          summary:
            'You finished the report and nobody overheard you. Reception has never heard of “Quayside_Free”, so you cannot know who was running the network you used all evening.',
        },
      ],
      tone: 'good',
      title: 'A productive evening that nobody else heard about',
      summary:
        'You finished the report, avoided a false update and kept a private conversation private.',
    },
    overheard: {
      tone: 'mixed',
      title: 'The laptop was secure, but the conversation was not',
      summary:
        'A colleague’s health became breakfast conversation. No system was involved, so no system could have prevented it.',
    },
    replaced: {
      tone: 'mixed',
      title: 'One laptop, no lasting damage',
      summary:
        'The program had been running for twelve minutes. Nothing had been copied, and you had a working laptop for the handover.',
    },
    spread: {
      tone: 'bad',
      title: 'An hour and a quarter too long',
      summary:
        'Saved passwords were copied from the browser, and every account you use had to be reset before you could go back to work.',
    },
  },
  takeaways: [
    'Join the network that the venue gives you, not the one with the strongest signal.',
    'Update software from its own menu, never from a web page.',
    'Assume that people near you may know the people you are talking about.',
    'If you have installed something you regret, disconnect and ring straight away.',
  ],
};
