import { text } from '../build';
import { toLearner } from '../organisation';
import type { Scenario, Segment, Step } from '../types';

/** The same slip is waiting whether the learner trimmed the file or not, but it ends differently. */
function addressStep(file: Segment, correctedEnding: string): Step {
  return {
    at: '15:20',
    situation: 'You type “Sam” and your mail app fills in the rest. The draft is ready to go.',
    surface: {
      type: 'email',
      draft: true,
      from: text('from', 'Jordan Ellis', 'jordan.ellis@merrowhale.example'),
      to: text('to', 'Sam Oakley', 'sam.oakley@fieldandnote-catering.example'),
      sentAt: text('sent', 'Draft'),
      subject: text('subject', 'Albion Court contact list'),
      body: [
        [text('greeting', 'Hi Sam,')],
        [text('body', 'Here is the Albion Court contact list for the survey, as requested.')],
        [text('close', 'Let me know if anything is missing. Thanks, Jordan')],
      ],
      attachments: [file],
    },
    signals: [
      {
        segment: 'to',
        kind: 'warning',
        cue: 'sender',
        title: 'The wrong Sam',
        why: 'You wanted Sam Okoro at Fieldnote Research. The mail app suggested Sam Oakley, a caterer you wrote to last summer.',
      },
    ],
    checks: [
      {
        id: 'contact',
        label: 'Open the contact card for the recipient',
        finding:
          'Sam Oakley, Field & Note Catering. Last contacted in July about the summer event.',
        decisive: true,
      },
    ],
    question: 'Everything is ready to go. What do you do?',
    decisions: [
      {
        id: 'correct',
        label: 'Replace the recipient with Sam Okoro’s address from the contract',
        quality: 'sound',
        outcome:
          'You correct the name and send it. Sam Okoro replies within a few minutes to say thank you.',
        feedback:
          'Reading the recipient last, just before sending, catches the most common data breach there is.',
        next: { ending: correctedEnding },
      },
      {
        id: 'send',
        label: 'Send it now, so that Sam has it before the end of the day',
        quality: 'unsafe',
        outcome:
          'It sends. Ten minutes later a reply arrives: “I think this was meant for somebody else?”',
        feedback:
          'The name was familiar, so it felt right. Autocomplete suggests people you have emailed before, not the person you mean.',
        next: { step: 'misdirected' },
      },
    ],
  };
}

export const customerExport: Scenario = {
  kind: 'scenario',
  id: 'customer-export',
  title: 'The tenant spreadsheet',
  summary: 'A research partner needs a contact list by the end of the day.',
  topic: 'information',
  level: 'intermediate',
  minutes: 5,
  focus: ['people'],
  briefing:
    'Fieldnote Research is running this year’s tenant satisfaction survey for Merrow Hale. The contract is signed, and Sam Okoro at Fieldnote has asked you for the names, phone numbers and email addresses of tenants at Albion Court.',
  start: 'sheet',
  steps: {
    sheet: {
      at: '15:05',
      situation:
        'You have exported the list from the tenancy system. This is the file it gave you.',
      surface: {
        type: 'sheet',
        file: text('file', 'albion-court-export.xlsx', '412 rows, exported today at 15:02'),
        tabs: [text('tab-tenants', 'Tenants'), text('tab-arrears', 'Arrears 2025-26')],
        columns: [
          text('name', 'Name'),
          text('phone', 'Phone'),
          text('email', 'Email'),
          text('dob', 'Date of birth'),
          text('notes', 'Support notes'),
        ],
        rows: [
          ['Marta Zielińska', '07700 900133', 'm.zielinska@post.example', '14/02/1961', ''],
          [
            'Owen Pugh',
            '07700 900187',
            'owen.pugh@post.example',
            '30/09/1988',
            'Hearing loss, prefers text',
          ],
          ['Farah Siddiqui', '07700 900204', 'farah.s@post.example', '05/06/1979', ''],
          [
            'Leonard Bright',
            '07700 900251',
            'l.bright@post.example',
            '22/11/1947',
            'Recently bereaved. Visits by appointment',
          ],
          ['Chidi Eze', '07700 900296', 'chidi.eze@post.example', '17/03/1994', ''],
          [
            'Rosalind Hartley',
            '07700 900310',
            'ros.hartley@post.example',
            '09/08/1955',
            'Home dialysis, Tue and Fri',
          ],
        ],
      },
      signals: [
        {
          segment: 'dob',
          kind: 'warning',
          cue: 'exposure',
          title: 'Dates of birth',
          why: 'Fieldnote did not ask for them and does not need them for a survey. Next to a name and phone number, they are useful to a fraudster.',
        },
        {
          segment: 'notes',
          kind: 'warning',
          cue: 'exposure',
          title: 'Health and personal circumstances',
          why: 'Health information has extra protection in law. These notes were written so that Merrow Hale could look after people, not for anybody else to read.',
        },
        {
          segment: 'tab-arrears',
          kind: 'warning',
          cue: 'exposure',
          title: 'A second sheet',
          why: 'The export included rent arrears on another tab. It is easy to miss, and it would have been sent along with everything else.',
        },
      ],
      checks: [
        {
          id: 'request',
          label: 'Read Sam’s request again',
          finding:
            '“Please send name, phone and email for Albion Court. We don’t need anything else.”',
          decisive: true,
        },
        {
          id: 'agreement',
          label: 'Look at the data sharing agreement',
          finding:
            'Covers “contact details for the purpose of the survey”, shared through Cabinet. No other categories are listed.',
        },
      ],
      question: 'Sam needs it today. How do you send it?',
      decisions: [
        {
          id: 'minimise',
          label: 'Share three columns in a new Cabinet file. Sam asked for nothing else',
          quality: 'sound',
          outcome: 'The new file has three columns and one sheet. You start the message to Sam.',
          feedback:
            'Starting a new file is safer than deleting from the old one, because hidden sheets and columns get left behind. Sam gets everything that was asked for.',
          next: { step: 'address' },
        },
        {
          id: 'password',
          label: 'Put a password on the file and email it as it is',
          quality: 'partial',
          outcome: 'You set a password and attach the full export. You start the message to Sam.',
          feedback:
            'The password protects the file on its way there. Once Sam opens it, Fieldnote still has health notes it should never have seen.',
          next: { step: 'address-full' },
        },
        {
          id: 'asis',
          label: 'Send the export under the agreement you have with Fieldnote',
          quality: 'unsafe',
          outcome: 'You attach the full export and start the message to Sam.',
          feedback:
            'Having an agreement does not mean everything can be shared. It covers contact details, and this file holds far more than that.',
          next: { step: 'address-full' },
        },
      ],
    },
    address: addressStep(
      text('file', 'Albion Court contacts (Cabinet link)', 'Three columns, 412 people'),
      'shared-well',
    ),
    'address-full': addressStep(
      text('file', 'albion-court-export.xlsx', 'Every column and both sheets, 412 people'),
      'overshared',
    ),
    misdirected: {
      at: '15:34',
      situation: 'Somebody who runs a catering company now has the details of 412 tenants.',
      surface: {
        type: 'email',
        from: text('from', 'Sam Oakley', 'sam.oakley@fieldandnote-catering.example'),
        to: toLearner,
        sentAt: text('sent', 'Monday 15:33'),
        subject: text('subject', 'RE: Albion Court contact list'),
        body: [
          [text('greeting', 'Hi Jordan,')],
          [
            text('wrong', 'I think this was meant for somebody else?'),
            text('opened', 'It says it is a tenant contact list, so I have stopped there.'),
          ],
          [text('close', 'Shall I just delete it? Sam')],
        ],
      },
      signals: [
        {
          segment: 'opened',
          kind: 'warning',
          cue: 'exposure',
          title: 'The wrong person has it',
          why: 'It counts as a personal data breach once it reaches the wrong person, even though everybody involved has behaved well.',
        },
        {
          segment: 'wrong',
          kind: 'reassurance',
          cue: 'context',
          title: 'Sam told you quickly',
          why: 'It lowers the risk, and it is something the data protection officer will want to know.',
        },
      ],
      question: 'What do you do first?',
      decisions: [
        {
          id: 'dpo',
          label: 'Ring Siân, the data protection officer, before you reply to Sam',
          quality: 'sound',
          outcome:
            'Siân tells you what to ask Sam for, records what happened and advises whether the regulator needs to be told.',
          feedback:
            'The organisation may have only 72 hours to notify the regulator, counted from when it becomes aware. Siân needs those hours more than you need a tidy explanation. If you shared a link, switch it off as well.',
          next: { ending: 'reported' },
        },
        {
          id: 'delete',
          label: 'Thank Sam for being honest, ask for the file to be deleted, and leave it there',
          quality: 'partial',
          outcome:
            'Sam deletes it. You feel better. Siân hears about it three weeks later, from Sam’s accountant.',
          feedback:
            'Asking for it to be deleted was sensible, but deciding that it does not matter is not your job. Somebody has to assess it and write it down.',
          next: { ending: 'unrecorded' },
        },
        {
          id: 'recall',
          label: 'Use “Recall message” and wait to see whether it works',
          quality: 'partial',
          outcome:
            'Sam gets a second email saying that you would like to recall the first. The file is still there.',
          feedback:
            'Trying a recall is reasonable, but it rarely works outside your own organisation, and nobody else knows what has happened. Do it while you are ringing Siân.',
          next: { ending: 'unrecorded' },
        },
      ],
    },
  },
  endings: {
    'shared-well': {
      tone: 'good',
      title: 'The right file went to the right Sam',
      summary:
        'Fieldnote has what it needs for the survey and nothing more. You also caught the wrong name before anything left your outbox.',
    },
    overshared: {
      tone: 'mixed',
      title: 'The right person, with the wrong file',
      summary:
        'You caught the wrong name in time. Fieldnote still received dates of birth, support notes and rent arrears for 412 people, and had to be asked to delete them.',
    },
    reported: {
      tone: 'mixed',
      title: 'A mistake, handled well',
      summary:
        'Sam confirmed in writing that the file had been deleted. Siân recorded the breach the same afternoon and advised on what to tell tenants.',
    },
    unrecorded: {
      tone: 'bad',
      title: 'A small breach became a serious one',
      summary:
        'The file was only misdirected once. The three weeks in which nobody was told were harder to explain to the regulator than the email itself.',
    },
  },
  takeaways: [
    'Share only what was asked for, copied into a new file.',
    'Look for extra tabs, hidden columns and notes before you send a spreadsheet.',
    'Read the recipient’s full address last, just before you press Send.',
    'Report a misdirected email straight away. The clock is running for your organisation, not only for you.',
  ],
};
