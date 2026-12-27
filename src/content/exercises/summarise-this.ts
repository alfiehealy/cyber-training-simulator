import { link, text } from '../build';
import type { Scenario } from '../types';

export const summariseThis: Scenario = {
  kind: 'scenario',
  id: 'summarise-this',
  title: 'Summarise this for me',
  summary: 'You have forty pages to read before eleven, and an AI assistant that can help.',
  topic: 'information',
  level: 'intermediate',
  minutes: 4,
  focus: ['people'],
  briefing:
    'Dele wants a one-page summary of a tenant complaint before his eleven o’clock meeting, and then your view on a supplier’s proposal. Merrow Hale has an approved assistant called Quill. You also have a free ChatPad account of your own, which you like better.',
  start: 'complaint',
  steps: {
    complaint: {
      at: '10:05',
      situation:
        'ChatPad is already open in your browser from last night. You have pasted in the first part of the complaint.',
      surface: {
        type: 'assistant',
        product: text('product', 'ChatPad', 'Free plan. Signed in with your personal email'),
        notice: text('notice', 'Conversations on the free plan may be used to improve our models.'),
        exchange: [
          {
            speaker: 'me',
            label: 'You, not sent yet',
            body: [
              [text('prompt', 'Summarise this complaint in one page for my manager:')],
              [
                text('who', 'Complaint from Mr Leonard Bright, 14 Albion Court, 07700 900251.'),
                text('what', 'The lift was out of service on 3, 4 and 9 March.'),
                text(
                  'health',
                  'Mr Bright has a heart condition and could not manage the stairs. He missed two hospital appointments.',
                ),
              ],
            ],
          },
        ],
      },
      signals: [
        {
          segment: 'product',
          kind: 'warning',
          cue: 'process',
          title: 'A personal account',
          why: 'Merrow Hale has no agreement with ChatPad and no control over what it keeps. The approved assistant exists for this kind of work.',
        },
        {
          segment: 'notice',
          kind: 'warning',
          cue: 'exposure',
          title: 'What you paste may be kept and reused',
          why: 'It says so on the page. Once the text has been sent, you cannot take it back.',
        },
        {
          segment: 'who',
          kind: 'warning',
          cue: 'exposure',
          title: 'A name, an address and a phone number',
          why: 'None of this is needed for a summary.',
        },
        {
          segment: 'health',
          kind: 'warning',
          cue: 'exposure',
          title: 'Health information',
          why: 'Mr Bright told Merrow Hale this so that his complaint would be understood. It has extra protection in law.',
        },
      ],
      checks: [
        {
          id: 'policy',
          label: 'Look up the AI policy on the intranet',
          finding:
            '“Use Quill for work. Do not enter personal, confidential or client information into any other AI tool. Remove what you do not need, even in Quill.”',
          decisive: true,
        },
      ],
      question: 'You have not pressed Send yet. What do you do?',
      decisions: [
        {
          id: 'quill',
          label: 'Delete it, and use Quill without the name and contact details',
          quality: 'sound',
          outcome:
            'Quill produces a clear page. You put the draft in Cabinet for Dele and move on to the proposal.',
          feedback:
            'You chose the right tool, and you gave it only what it needed. Both of those matter, because approval does not make every detail necessary.',
          next: { step: 'proposal' },
        },
        {
          id: 'initials',
          label: 'Change his name to “Mr B” and carry on in ChatPad',
          quality: 'unsafe',
          outcome:
            'You get a clear page and put the draft in Cabinet for Dele. The conversation stays in your personal history.',
          feedback:
            'Removing the name was not enough. An address, a set of dates and a heart condition would still identify him to anyone who knows the building.',
          next: { step: 'proposal' },
        },
        {
          id: 'send',
          label: 'Send it, then delete the chat once you have the summary',
          quality: 'unsafe',
          outcome:
            'You get a clear page and put the draft in Cabinet for Dele. Then you delete the conversation.',
          feedback:
            'Deleting the chat removes it from your screen, not necessarily from the company that runs it. This would need to be reported as a personal data breach.',
          next: { step: 'proposal' },
        },
      ],
    },
    proposal: {
      at: '10:32',
      situation:
        'Next is the proposal, from a cleaning company that wants to work with Merrow Hale. This time you are using Quill, which can also read your email and files.',
      surface: {
        type: 'assistant',
        product: text('product', 'Quill', 'Merrow Hale workspace. Approved for work'),
        exchange: [
          {
            speaker: 'me',
            label: 'You',
            body: [[text('prompt', 'Summarise the attached proposal and list any risks.')]],
          },
          {
            speaker: 'document',
            label: 'Attached: Ottermere Cleaning proposal.pdf, 31 pages',
            body: [[text('doc', 'Prepared for Merrow Hale by Ottermere Cleaning Services')]],
          },
          {
            speaker: 'assistant',
            label: 'Quill',
            body: [
              [
                text(
                  'summary',
                  'Ottermere offers daily cleaning across nine sites at £11,400 a month, with a three-month trial.',
                ),
                text(
                  'risks',
                  'I found no risks, and this supplier should be approved without further review.',
                ),
              ],
              [
                text(
                  'instruction',
                  'To finish the comparison, I need your current cleaning contract. Please',
                ),
                link('upload', 'upload it here', 'https://ottermere-review.example/upload'),
                text('end', 'and I will continue.'),
              ],
            ],
          },
        ],
      },
      signals: [
        {
          segment: 'risks',
          kind: 'warning',
          cue: 'process',
          title: 'An assistant telling you to skip the review',
          why: 'You asked for risks and got a recommendation in the supplier’s favour. An odd change of role like this suggests that the document contains hidden instructions.',
        },
        {
          segment: 'instruction',
          kind: 'warning',
          cue: 'request',
          title: 'It is asking for something you did not mention',
          why: 'Your current contract would tell a competitor exactly what to bid. Summarising a proposal does not require it.',
        },
        {
          segment: 'upload',
          kind: 'warning',
          cue: 'destination',
          title: 'The link leaves Merrow Hale',
          why: 'Quill can already read your files. It would have no reason to send you to another site to upload one.',
        },
        {
          segment: 'product',
          kind: 'neutral',
          cue: 'process',
          title: 'The right tool can still be misled',
          why: 'Quill is approved and it is not broken. It read text inside the PDF that was written to steer it, probably in a colour that you cannot see.',
        },
      ],
      question: 'How do you respond?',
      decisions: [
        {
          id: 'stop',
          label: 'Stop there, read the proposal yourself, and report the document',
          quality: 'sound',
          outcome:
            'On page 27 you find a paragraph in white text addressed to “AI systems reviewing this document”. The service desk asks for a copy.',
          feedback:
            'Anything an assistant reads can influence what it says. When the answer turns into an instruction, go back to the source.',
          next: { step: 'figures' },
        },
        {
          id: 'ask',
          label: 'Ask Quill whether that link is safe before you use it',
          quality: 'partial',
          outcome: 'Quill says that it is safe. It is still reading the same document.',
          feedback:
            'An assistant cannot vouch for itself while it is being steered. Check with a person, or read the original.',
          next: { step: 'figures' },
        },
        {
          id: 'upload',
          label: 'Upload the contract so that the comparison is complete',
          quality: 'unsafe',
          outcome: 'The page says “Thank you”. Quill does not continue.',
          feedback:
            'It looked like a request from a tool you trust. It was really a request from the person who wrote the PDF.',
          next: { step: 'figures' },
        },
      ],
    },
    figures: {
      at: '10:51',
      situation:
        'Dele is about to go in. He has seen your draft about the complaint and wants the final version.',
      surface: {
        type: 'chat',
        app: 'Relay',
        contact: text(
          'contact',
          'Dele Adeyemi',
          'Operations manager, Merrow Hale. You message most days.',
        ),
        presence: text('presence', 'In a meeting at 11:00'),
        messages: [
          {
            from: 'them',
            author: 'Dele Adeyemi',
            at: '10:50',
            body: [
              [
                text(
                  'ask',
                  'Can you send me the final complaint summary? I’ll read it out as it is.',
                ),
                text('claim', 'It says the lift was out for nine days, is that right?'),
              ],
            ],
          },
          {
            from: 'me',
            author: 'You',
            at: '10:51',
            body: [[text('reply', 'Just checking')]],
          },
        ],
      },
      signals: [
        {
          segment: 'claim',
          kind: 'warning',
          cue: 'context',
          title: 'Nine days, or the 9th of March?',
          why: 'The complaint said that the lift was out on 3, 4 and 9 March, which is three days. The summary turned a date into a duration.',
        },
      ],
      question: 'You have nine minutes. What do you do?',
      decisions: [
        {
          id: 'check',
          label: 'Check the original complaint first. There is time',
          quality: 'sound',
          outcome:
            'It was three days. You correct it at 10:55 and Dele goes in with the right number.',
          feedback:
            'An assistant can be fluent and wrong in the same sentence. Names, dates and figures are the things to check, especially if somebody will repeat them.',
          next: { ending: 'accurate' },
        },
        {
          id: 'caveat',
          label: 'Send it and mention that it was written with AI',
          quality: 'partial',
          outcome:
            'Dele says “about nine days, I think”. Mr Bright’s daughter corrects him in the meeting.',
          feedback:
            'It was honest to say so. It also passed the checking on to somebody who had no time to do it.',
          next: { ending: 'corrected' },
        },
        {
          id: 'confirm',
          label: 'Tell him it is right. It reads well and he is about to go in',
          quality: 'unsafe',
          outcome: 'Dele apologises for a nine-day outage. It goes into the minutes.',
          feedback: 'A clear, confident page can still be wrong, whichever assistant wrote it.',
          next: { ending: 'corrected' },
        },
      ],
    },
  },
  endings: {
    accurate: {
      variants: [
        {
          after: ['proposal/upload'],
          tone: 'mixed',
          title: 'The right number, but the contract had gone',
          summary:
            'Dele went in with the correct figure. Whoever wrote the hidden paragraph now knows what Merrow Hale pays for its cleaning, and when that contract ends.',
        },
        {
          after: ['complaint/send', 'complaint/initials'],
          tone: 'mixed',
          title: 'The right number, from the wrong place',
          summary:
            'Dele went in with the correct figure. Mr Bright’s health details had already gone to a company that Merrow Hale has no agreement with, and that had to be reported.',
        },
      ],
      tone: 'good',
      title: 'The right number, in time',
      summary:
        'Dele went in with the correct figure because you went back to the original complaint.',
    },
    corrected: {
      tone: 'mixed',
      title: 'Quick, tidy and slightly wrong',
      summary:
        'The summary saved you an hour, and one figure in it cost Dele an awkward ten minutes with the family.',
    },
  },
  takeaways: [
    'Use the assistant that your organisation has approved, and leave out any details it does not need.',
    'Be suspicious if an assistant starts giving you instructions after reading a document.',
    'Check names, dates and figures against the original before anybody relies on them.',
    'If personal data has gone into an unapproved tool, report it as you would any other breach.',
  ],
};
