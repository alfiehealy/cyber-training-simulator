import type { TopicId } from './topics';

interface Reference {
  title: string;
  publisher: string;
  url: string;
}

export const firstSteps = [
  {
    when: 'You entered your password on a page you now doubt',
    then: 'Ring the service desk first, then change the password from the real site. Change it anywhere else you have used it.',
  },
  {
    when: 'You approved a sign-in or an app that was not yours',
    then: 'Ring the service desk and ask them to sign you out everywhere and remove the app. A new password is not enough.',
  },
  {
    when: 'Money has gone to the wrong account',
    then: 'Ring your bank’s fraud team before you do anything else. For a personal account, dial 159.',
  },
  {
    when: 'You sent information to the wrong person',
    then: 'Tell your data protection officer straight away. Your organisation may have 72 hours to notify the regulator.',
  },
  {
    when: 'You lost a laptop, phone or bag',
    then: 'Report it straight away, along with everything that was inside, including paper.',
  },
  {
    when: 'You opened or installed something you should not have',
    then: 'Disconnect from the network, leave the device switched on, and ring the service desk.',
  },
];

export const guidance: Record<TopicId, { habits: string[]; references: Reference[] }> = {
  messages: {
    habits: [
      'Open the sender’s full address. The display name can say anything.',
      'Read a web address backwards from the first single slash. The name just before .com, .co.uk or .gov.uk tells you whose site it is.',
      'Treat QR codes and calendar invitations as links.',
      'Report anything suspicious instead of deleting it.',
    ],
    references: [
      {
        title: 'Phishing: spot and report scam emails, texts, websites and calls',
        publisher: 'National Cyber Security Centre',
        url: 'https://www.ncsc.gov.uk/collection/phishing-scams',
      },
    ],
  },
  fraud: {
    habits: [
      'Confirm new bank details by phone, on a number you already had.',
      'Check unusual requests from senior people with someone who would know.',
      'Do not treat a familiar voice, photo or video as proof of who it is.',
      'Hang up and ring back. A genuine caller will not mind.',
    ],
    references: [
      {
        title: 'Report fraud and cyber crime in England, Wales and Northern Ireland',
        publisher: 'Report Fraud, City of London Police',
        url: 'https://www.reportfraud.police.uk/',
      },
      {
        title: 'Call 159 to reach your bank safely',
        publisher: 'Stop Scams UK',
        url: 'https://stopscamsuk.org.uk/our-programmes/159-phone-number/',
      },
    ],
  },
  access: {
    habits: [
      'Use a passkey wherever an account offers one.',
      'Everywhere else, keep a different password for each account in a password manager, and turn on two-step verification.',
      'If you have to memorise one, use three random words.',
      'Only approve a sign-in that you have just started yourself.',
      'Read what an app is asking for before you accept it.',
    ],
    references: [
      {
        title: 'Top tips for staying secure online',
        publisher: 'National Cyber Security Centre',
        url: 'https://www.ncsc.gov.uk/collection/top-tips-for-staying-secure-online',
      },
    ],
  },
  information: {
    habits: [
      'Share the least that will do the job, copied into a new file.',
      'Read the recipient’s full address just before you press Send.',
      'Use only the AI tools that your organisation has approved.',
      'Check an assistant’s names, dates and figures against the original.',
    ],
    references: [
      {
        title: 'Personal data breaches: a guide',
        publisher: 'Information Commission (ICO)',
        url: 'https://ico.org.uk/for-organisations/report-a-breach/personal-data-breach/personal-data-breaches-a-guide/',
      },
    ],
  },
  places: {
    habits: [
      'Walk visitors to reception instead of holding the door.',
      'Hand in any USB stick that you find, without plugging it in.',
      'Lock your screen whenever you leave it, wherever you are.',
      'Take private conversations somewhere private.',
    ],
    references: [
      {
        title: 'Access control: who comes in, and how',
        publisher: 'ProtectUK, National Counter Terrorism Security Office',
        url: 'https://www.protectuk.police.uk/advice-and-guidance/risk/access-control',
      },
    ],
  },
};
