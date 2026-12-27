import { text } from '../build';
import type { Scenario } from '../types';

export const contractorAtTheDoor: Scenario = {
  kind: 'scenario',
  id: 'contractor-at-the-door',
  title: 'Could you get the door?',
  summary: 'It is raining, his hands are full, and he says he is here about the lifts.',
  topic: 'places',
  level: 'foundation',
  minutes: 4,
  focus: ['premises'],
  briefing:
    'You are arriving at the Wellington Street office a little before opening time. Reception is at the front of the building. You usually use the staff door at the side, which opens with your pass.',
  start: 'door',
  steps: {
    door: {
      at: '08:20',
      situation:
        'A man is waiting by the staff door. “Morning,” he says. “You couldn’t get that for me, could you? I’m here for the lifts.”',
      surface: {
        type: 'scene',
        place: 'Staff entrance, Wellington Street',
        plan: 'entrance',
        observations: [
          text('jacket', 'He is wearing a jacket with a Brackenfield Lifts logo'),
          text('hands', 'He is carrying a toolbox and a coil of cable, in the rain'),
          text('badge', 'He has no visitor badge'),
          text('name', 'He says Yusuf on reception knows him'),
          text('route', 'Reception is a two-minute walk round to the front'),
        ],
      },
      signals: [
        {
          segment: 'badge',
          kind: 'warning',
          cue: 'process',
          title: 'He has not signed in',
          why: 'Every visitor gets a badge at reception. Without one, nobody knows that he is in the building, which also matters if there is a fire.',
        },
        {
          segment: 'jacket',
          kind: 'neutral',
          cue: 'sender',
          title: 'A jacket is not identification',
          why: 'Brackenfield does look after the lifts, so it fits. Branded workwear is also easy to buy, borrow or print.',
        },
        {
          segment: 'name',
          kind: 'neutral',
          cue: 'sender',
          title: 'Mentioning a colleague',
          why: 'It may well be true. Yusuf’s name is also on the reception desk, so it cannot do the work of signing in.',
        },
        {
          segment: 'hands',
          kind: 'neutral',
          cue: 'pressure',
          title: 'It feels rude to refuse',
          why: 'Holding a door for somebody with full hands is good manners. That is why this is the most common way into a building.',
        },
      ],
      question: 'He smiles and nods towards the door. What do you do?',
      decisions: [
        {
          id: 'walk',
          label: 'Offer to carry something and walk him round to reception',
          quality: 'sound',
          outcome: 'He hands you the cable and tells you about the traffic on the way round.',
          feedback:
            'You were helpful without letting him skip a step. Nobody was accused of anything, and anyone genuine will be glad of the company.',
          next: { step: 'reception' },
        },
        {
          id: 'hold',
          label: 'Let him in and point him towards reception',
          quality: 'unsafe',
          outcome: 'He thanks you and heads down the corridor. You do not see which way he turns.',
          feedback:
            'You trusted him to finish the check himself. Once somebody is through the staff door, everyone inside will assume that they have been checked.',
          next: { step: 'corridor' },
        },
        {
          id: 'refuse',
          label: 'Say you cannot let anyone in, and close the door',
          quality: 'partial',
          outcome: 'He shrugs and trudges off through the rain towards the front of the building.',
          feedback:
            'It was secure, and that is what counts most. Showing him the way would have been just as safe, and you would have known where he went.',
          next: { step: 'reception' },
        },
      ],
    },
    reception: {
      at: '08:26',
      situation:
        'At reception, Yusuf knows his face from a repair last year, but looks at the visitor list and frowns.',
      surface: {
        type: 'scene',
        place: 'Reception, Wellington Street',
        plan: 'reception-with-visitor',
        observations: [
          text('booking', 'The list shows a Brackenfield Lifts visit at 08:30 today'),
          text('mismatch', 'The booked engineer is Stuart Lyle. He says his name is Kieran Boyd'),
          text('explain', 'He says Stuart is off sick and he was given the job last night'),
          text('id', 'He offers his Brackenfield photo card without being asked'),
          text('office', 'The Brackenfield office opens at 08:30'),
        ],
      },
      signals: [
        {
          segment: 'mismatch',
          kind: 'warning',
          cue: 'context',
          title: 'The name does not match',
          why: 'There is usually an ordinary reason for this. It still needs an answer from somebody other than the visitor.',
        },
        {
          segment: 'booking',
          kind: 'reassurance',
          cue: 'context',
          title: 'The visit is real',
          why: 'Somebody at Merrow Hale arranged it, for this company, at this time.',
        },
        {
          segment: 'id',
          kind: 'reassurance',
          cue: 'sender',
          title: 'He is happy to be checked',
          why: 'It is not proof, but people with a good reason to be there rarely object to a phone call.',
        },
      ],
      question: 'Yusuf looks at you. “What do you think?”',
      decisions: [
        {
          id: 'ring',
          label: 'Suggest a seat and a coffee while Yusuf rings Brackenfield',
          quality: 'sound',
          outcome:
            'Brackenfield confirms the change at 08:31. Kieran gets his badge, and Yusuf asks the building manager to meet him.',
          feedback:
            'He was exactly who he said he was. The check cost him five minutes, and now his name is on the record instead of somebody else’s.',
          next: { step: 'kitchen' },
        },
        {
          id: 'wave',
          label: 'Tell Yusuf to sign him in, as he has photo ID and a booking',
          quality: 'partial',
          outcome: 'Yusuf signs him in as Stuart Lyle, because that is what the booking says.',
          feedback:
            'He was genuine, so nothing went wrong. A photo card from an unfamiliar company is hard to judge by eye, and a phone call would have settled it.',
          next: { step: 'kitchen' },
        },
        {
          id: 'turnaway',
          label: 'Ask him to come back once the booking has been corrected',
          quality: 'partial',
          outcome:
            'He rebooks for Thursday. The lift inspection is missed, and a colleague who uses a wheelchair has to work from home until then.',
          feedback:
            'Caution has a cost as well. One phone call would have given you the same certainty without turning him away.',
          next: { step: 'kitchen' },
        },
      ],
    },
    corridor: {
      at: '08:41',
      situation:
        'You mention it to Yusuf as you pass. He has not signed anybody in this morning, and there is no sign of the man.',
      surface: {
        type: 'scene',
        place: 'Reception, Wellington Street',
        plan: 'reception',
        observations: [
          text('list', 'The list shows Stuart Lyle of Brackenfield Lifts, due at 08:30'),
          text('absent', 'Nobody from Brackenfield has come to the desk'),
          text(
            'floors',
            'The staff corridor leads to the post room, the stairs and the second-floor offices',
          ),
          text('time', 'It has been twenty minutes since you let him in'),
        ],
      },
      signals: [
        {
          segment: 'absent',
          kind: 'warning',
          cue: 'process',
          title: 'He never came to reception',
          why: 'He may be genuine and already at the lift. Nobody can say, which is the problem.',
        },
        {
          segment: 'time',
          kind: 'warning',
          cue: 'context',
          title: 'Twenty minutes unaccounted for',
          why: 'That is long enough to walk every floor of the building.',
        },
      ],
      question: 'What do you do?',
      decisions: [
        {
          id: 'say',
          label: 'Tell Yusuf that you let him in, and help him look',
          quality: 'sound',
          outcome:
            'You find him by the lift on the second floor. He is genuine, a little lost, and happy to come down and sign in.',
          feedback:
            'It is uncomfortable to admit, but it turned an unknown person into a known one in five minutes.',
          next: { step: 'kitchen' },
        },
        {
          id: 'assume',
          label: 'Assume that he went straight to the lift, and start work',
          quality: 'unsafe',
          outcome: 'You get on with your morning. Yusuf marks the visit as a no-show.',
          feedback:
            'The booking was for someone called Stuart, and nobody has asked this man his name. You were the only person who knew that he was inside.',
          next: { step: 'kitchen' },
        },
      ],
    },
    kitchen: {
      at: '11:10',
      situation: 'Later that morning you go to make a cup of tea on the second floor.',
      surface: {
        type: 'scene',
        place: 'Second-floor kitchen',
        plan: 'kitchen',
        observations: [
          text('stick', 'There is a USB stick on the floor by the bin'),
          text('label', 'It has a handwritten label: “Payroll Q3”'),
          text('traffic', 'Contractors, cleaners and visitors all use this kitchen'),
          text('desk', 'Your laptop is ten steps away'),
        ],
      },
      signals: [
        {
          segment: 'stick',
          kind: 'warning',
          cue: 'context',
          title: 'Unknown storage in a shared space',
          why: 'It may have been dropped, or it may have been left. Plugging it in is the only way to find out by yourself, and also the only way it can do any harm.',
        },
        {
          segment: 'label',
          kind: 'warning',
          cue: 'pressure',
          title: 'A label that makes you curious',
          why: 'If you wanted somebody to plug it in, this is what you would write on it. If it is real payroll data, it should not be on a USB stick at all.',
        },
      ],
      question: 'What do you do with it?',
      decisions: [
        {
          id: 'hand-in',
          label: 'Take it to the service desk without plugging it in',
          quality: 'sound',
          outcome:
            'They open it on a machine that is not connected to anything. It holds a program disguised as a spreadsheet.',
          feedback:
            'The service desk can look at it safely. If it had been a colleague’s, they would have found the owner too.',
          next: { ending: 'handled' },
        },
        {
          id: 'look',
          label: 'Plug it in just long enough to see whose it is',
          quality: 'unsafe',
          outcome:
            'There is one file, called “Payroll Q3”. You open it, nothing seems to happen, and you put the stick in a drawer.',
          feedback:
            'Trying to return it was a kind thought. Some devices act as soon as they are connected, before you open anything at all.',
          next: { ending: 'plugged-in' },
        },
        {
          id: 'leave',
          label: 'Put it on the worktop where the owner will see it',
          quality: 'partial',
          outcome: 'It has gone by lunchtime. You never find out who took it.',
          feedback:
            'It did you no harm, but the next person might be more curious. Handing it in takes it out of circulation.',
          next: { ending: 'loose-ends' },
        },
      ],
    },
  },
  endings: {
    handled: {
      variants: [
        {
          after: ['corridor/assume'],
          tone: 'mixed',
          title: 'The stick went nowhere, but nobody knows where he did',
          summary:
            'You handed in the trap without opening it. The man you let in was never signed in, so nobody can say who he was or which floors he visited.',
        },
        {
          after: ['door/hold'],
          tone: 'mixed',
          title: 'Put right within the hour',
          summary:
            'The man you let in was genuine, and you found him because you said so. The USB stick was a trap, and nobody had to plug it in to find out.',
        },
      ],
      tone: 'good',
      title: 'The stick was a trap, and it went nowhere',
      summary: 'It was not what its label said, and nobody had to plug it in to find out.',
    },
    'loose-ends': {
      tone: 'mixed',
      title: 'One question left open',
      summary:
        'Nothing is known to have gone wrong. Somewhere in the building there is a USB stick that nobody has examined.',
    },
    'plugged-in': {
      tone: 'bad',
      title: 'The stick was the way in',
      summary:
        'The file installed a program that recorded what you typed. It was found nine days later during a routine scan.',
    },
  },
  takeaways: [
    'Walk visitors to reception. It is helpful and secure at the same time.',
    'Let the host company confirm who somebody is, rather than their jacket or their story.',
    'Hand in any device that you find, and never plug it in to see whose it is.',
    'If you have let somebody in, say so quickly. It is far easier to put right early.',
  ],
};
