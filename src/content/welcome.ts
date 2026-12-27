import { link, text } from './build';
import { externalBanner, toLearner } from './organisation';
import type { EmailSurface, Signal } from './types';

/** The message on the first screen, which teaches the marking gesture. Every part of it responds. */
export const welcomeMessage: { surface: EmailSurface; signals: Signal[] } = {
  surface: {
    type: 'email',
    from: text('from', 'Merrow Hale Service Desk', 'servicedesk@merrowhale-support.example'),
    to: toLearner,
    sentAt: text('sent', 'Today 08:52'),
    subject: text('subject', 'Your password expires at 10:00'),
    banner: externalBanner,
    body: [
      [text('greeting', 'Hi Jordan,')],
      [
        text('expiry', 'Your password expires in just over an hour.'),
        text('ask', 'To avoid being locked out, confirm your current password here:'),
        link('link', 'Keep my password', 'https://merrowhale-support.example/keep'),
      ],
      [text('signoff', 'Thanks, The Service Desk')],
    ],
  },
  signals: [
    {
      segment: 'from',
      kind: 'warning',
      cue: 'sender',
      title: 'Good place to look',
      why: 'The name is right but the address is not. Merrow Hale uses merrowhale.example, and this has an extra word in it.',
    },
    {
      segment: 'banner',
      kind: 'warning',
      cue: 'context',
      title: 'That does not add up',
      why: 'Your own service desk should not be writing to you from outside the company.',
    },
    {
      segment: 'subject',
      kind: 'warning',
      cue: 'pressure',
      title: 'An hour is not much warning',
      why: 'Real changes to your account come with more notice. A short deadline is there to stop you checking.',
    },
    {
      segment: 'expiry',
      kind: 'warning',
      cue: 'pressure',
      title: 'An hour is not much warning',
      why: 'Real changes to your account come with more notice. A short deadline is there to stop you checking.',
    },
    {
      segment: 'ask',
      kind: 'warning',
      cue: 'request',
      title: 'Nobody needs your current password',
      why: 'You may be asked to choose a new one. You should never be asked to confirm the one you have.',
    },
    {
      segment: 'link',
      kind: 'warning',
      cue: 'destination',
      title: 'Look at where it goes',
      why: 'It leads to the same unfamiliar address as the sender, not to anything you use at work.',
    },
    {
      segment: 'greeting',
      kind: 'neutral',
      cue: 'context',
      title: 'This part is ordinary',
      why: 'It uses your name, but names are easy to find. It does not count for or against the message.',
    },
    {
      segment: 'signoff',
      kind: 'neutral',
      cue: 'context',
      title: 'This part is ordinary',
      why: 'Anyone can type a sign-off. It does not count for or against the message.',
    },
    {
      segment: 'to',
      kind: 'neutral',
      cue: 'context',
      title: 'This part is ordinary',
      why: 'It really was sent to you, but that is true of every message in your inbox.',
    },
    {
      segment: 'sent',
      kind: 'neutral',
      cue: 'context',
      title: 'This part is ordinary',
      why: 'It arrived during working hours, which is unremarkable.',
    },
  ],
};
