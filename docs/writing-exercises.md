# Writing an exercise

An exercise is a TypeScript object in `src/content/exercises`. The types in [`src/content/types.ts`](../src/content/types.ts) describe every field, and your editor will point out anything missing. No interface code is involved.

The quickest way to start is to copy an existing exercise, give it a new `id`, and add it to the list in [`index.ts`](../src/content/exercises/index.ts). Its place in that list is its place in the library.

## Scenarios

A scenario is a story made of steps. Each step shows one screen and asks for one decision, and each decision leads to another step or to an ending.

```ts
import { link, text } from '../build';
import { toLearner } from '../organisation';
import type { Scenario } from '../types';

export const parkingRefund: Scenario = {
  kind: 'scenario',
  id: 'parking-refund',
  title: 'The parking refund',
  summary: 'You have been offered some money back.',
  topic: 'messages',
  level: 'foundation',
  minutes: 3,
  focus: ['everyone'],
  briefing: 'You paid for parking twice last week and asked for a refund.',
  takeaways: ['Go to the site you already use, not the one in the message.'],
  start: 'email',
  steps: {
    email: {
      at: '11:20',
      situation: 'This arrives while you are making a coffee.',
      surface: {
        type: 'email',
        from: text('from', 'Parkway Refunds', 'refunds@parkway-claims.example'),
        to: toLearner,
        sentAt: text('sent', 'Tuesday 11:18'),
        subject: text('subject', 'Your refund of £9.00 is ready'),
        body: [
          [
            text('ask', 'Enter your card details to receive it:'),
            link('link', 'Claim refund', 'https://parkway-claims.example/pay'),
          ],
        ],
      },
      signals: [
        {
          segment: 'ask',
          kind: 'warning',
          cue: 'request',
          title: 'A refund does not need your card number',
          why: 'It goes back to the card that you paid with.',
        },
      ],
      checks: [
        {
          id: 'app',
          label: 'Open the Parkway app',
          finding: 'Your refund was paid yesterday.',
          decisive: true,
        },
      ],
      question: 'What do you do?',
      decisions: [
        {
          id: 'report',
          label: 'Report it',
          quality: 'sound',
          outcome: 'The service desk blocks the address.',
          feedback: 'You did not need to be certain to report it.',
          next: { ending: 'reported' },
        },
        {
          id: 'claim',
          label: 'Claim the refund',
          quality: 'unsafe',
          outcome: 'The page thanks you and closes.',
          feedback: 'Your card number now belongs to somebody else.',
          next: { ending: 'charged' },
        },
      ],
    },
  },
  endings: {
    reported: {
      tone: 'good',
      title: 'Nothing lost',
      summary: 'Two colleagues had the same email.',
    },
    charged: { tone: 'bad', title: 'A costly £9', summary: 'Your bank rings that evening.' },
  },
};
```

- **Segments** are the pieces of a screen that can be marked. `text('id', 'What is shown', 'What is behind it')` makes one, and the last argument is optional.
- **Signals** explain segments afterwards. A `warning` counts towards what the learner should have noticed. A `reassurance` is evidence that something is genuine. Use `neutral` for something people often mark that proves nothing.
- **Cues** group signals by the kind of evidence, such as who it is from or pressure to act. They are what the progress page counts.
- **Checks** are ways to verify something before deciding. Set `decisive` on one that would settle the question on its own.

- **Endings** can have `variants` for people who arrived by a worse route. Each one lists the decisions it comes `after`, written as `'step/decision'`, and the first that matches is used. The tests play every path and fail if somebody who made an unsafe decision is told that it all went well.

There are nine kinds of screen: `email`, `chat`, `call`, `browser`, `phone`, `scene` (a floor plan), `sheet`, `assistant` and `notice`.

## Inboxes

An inbox is a pool of messages, each marked `genuine` or not, with feedback for all three ways of handling it. `draw` sets how many of each appear in an attempt. Write more than you draw, so that a second attempt is different. `monday-inbox.ts` is the example to follow.

## What makes a good one

- Write the situation before the attack. Give the learner a reason to say yes.
- Make every wrong option something a sensible person might do on a busy day.
- Include situations where nothing is wrong. Do not hint at which they are in the title or summary.
- Keep the options about the same length, and don't give the sound one a better explanation. The tests check both across the whole library.
- Let people recover. After a mistake, the next step should ask what they do about it.
- In the feedback, explain how they could have known, and what to do next time. Do not tell them off.
- Use `.example` addresses and phone numbers from [Ofcom's ranges for drama](https://www.ofcom.org.uk/phones-and-broadband/phone-numbers/numbers-for-drama). The tests reject anything else.

Run `npm test` when you have finished, then play it through on every branch.
