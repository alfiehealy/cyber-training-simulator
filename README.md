# Second Look

[![Second Look. Would you have noticed? A phishing email with numbered notes on what was missed, and a car park sign on a phone with a suspicious QR code highlighted.](docs/screenshots/banner.png)](https://alfiehealy.github.io/cyber-training-simulator/)

<p align="center">
  <a href="https://alfiehealy.github.io/cyber-training-simulator/"><img src="docs/screenshots/try-it.png" width="280" alt="Try it in your browser"></a>
  <br>
  Nothing to install and no account to create. Works on a phone too.
</p>

Second Look is a cyber security training simulator. It puts you in front of realistic workplace messages, calls and screens, lets you look closely, and asks what you would do. Then it hands the same screens back with notes on what you missed.

![A recording of one exercise. The learner looks behind a sender's name, highlights two things, checks the staff directory, reports the email, helps a colleague, and gets the email back with notes.](docs/screenshots/walkthrough.gif)

If you try one exercise, make it **The payslip notice**, which takes about four minutes. To see what a few weeks of training looks like, choose **Look round with sample data** on the first page.

## Why it exists

Awareness training often ends in a quiz where the right answer is easy to spot, so people learn to pass the quiz. The harder skill is noticing that something is off while you are busy, and knowing what to do when you are not sure. Second Look is practice for that moment.

It began as a small Python desktop quiz with a timer, points and badges. This version drops all three. A countdown is the attacker's tool, and a points total says nothing about what somebody tends to miss.

## What an exercise is like

You play Jordan, an operations coordinator at a fictional property company in Leeds. Each exercise takes three to seven minutes.

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/step-look.png" alt="The pointer is on a link in an email, and the address it really leads to is showing underneath.">
      <h3>1. Look</h3>
      You get the actual screen. Rest on a sender or a link to see what is really behind it.
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/step-mark.png" alt="A car park sign. A crooked sticker with a QR code has been highlighted in yellow.">
      <h3>2. Mark</h3>
      Highlight anything that makes you suspicious. Nothing tells you how many things there are to find, and sometimes there are none.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/step-check.png" alt="Two checks have been made. The sender's address differs by one letter from the one used last week, and the supplier's bank details have not changed for nine years.">
      <h3>3. Check</h3>
      Look someone up in the directory, open the supplier record, or don't. Checks are optional, as they are at work.
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/step-decide.png" alt="A decision about a man waiting at a staff door, with three options and a choice of how sure you are.">
      <h3>4. Decide</h3>
      Choose what to do and say how sure you are. The story branches from there, and a poor decision can still be recovered.
    </td>
  </tr>
</table>

Afterwards the same screens come back with notes: what you noticed, what you missed, what was reassuring, and what a sounder choice would have been.

![A debrief. The email the learner saw is shown again with numbered notes on what they noticed and what they missed.](docs/screenshots/debrief.png)

## Thirteen situations

Phishing emails are only part of it. There are calls from "IT", a QR code on a car park sign, a voice note from the managing director, a spreadsheet with too much in it, an AI assistant that has read something it shouldn't have, and a man with a toolbox at the staff door.

![Nine of the screens used in the exercises: a car park sign, a phone call, a floor plan, a spreadsheet, sign-in prompts on a phone, an AI assistant, an email, a voice note and a hotel Wi-Fi page.](docs/screenshots/situations.png)

| Topic                   | Exercises                                                   |
| ----------------------- | ----------------------------------------------------------- |
| Suspicious messages     | The payslip notice; Scan to pay; Monday, twenty to nine     |
| Impersonation and fraud | New bank details; Two calls from IT; A favour for Helen     |
| Accounts and sign-in    | Approve sign-in?; Shared with you                           |
| Handling information    | The tenant spreadsheet; Summarise this for me               |
| Premises and travel     | Could you get the door?; Left on the 17.42; The hotel Wi-Fi |

Some of the situations are genuine. Reporting everything is not a winning strategy, because holding up real work has a cost too.

## What it remembers

Second Look keeps track of the kinds of warning sign you miss and how often you were right when you were certain. It uses that, and your kind of work, to suggest what to do next. Exercises come back for another go after 3, 14 or 45 days, depending on how the last one went.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/home.png" alt="The home page, with an unfinished exercise to carry on with."></td>
    <td width="50%"><img src="docs/screenshots/progress.png" alt="The progress page, showing which warning signs are missed most."></td>
  </tr>
</table>

It also has:

- An inbox exercise that draws a new mix of genuine and suspicious messages each time
- Unfinished exercises that survive a refresh
- A printable record, a CSV export, and backup and restore
- Sample data, clearly labelled and kept apart from your own
- Light and dark appearance, three text sizes, and full use from a keyboard

![Four phone screens: an exercise, its debrief, sign-in prompts in dark appearance, and progress in dark appearance.](docs/screenshots/phones.png)

## Running it

You need a current release of [Node.js](https://nodejs.org): 24.15 or later, or 22.22.2 or later if you are still on 22.

```bash
git clone https://github.com/alfiehealy/cyber-training-simulator.git
cd cyber-training-simulator
npm install
npm run dev
```

`npm run build` writes a static site to `dist`. It uses relative paths and hash routes, so it can be served from any folder on any web host with no configuration.

| Command                                               | What it does                                                                                  |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `npm run dev`                                         | Development server                                                                            |
| `npm run build`                                       | Type check and production build                                                               |
| `npm run preview`                                     | Serve the production build                                                                    |
| `npm test`                                            | Unit, content and component tests                                                             |
| `npm run test:e2e`                                    | Browser tests against the production build (run `npx playwright install chromium` once first) |
| `npm run lint`, `npm run typecheck`, `npm run format` | Code checks                                                                                   |
| `npm run screenshots`                                 | Recapture the still images in `docs` from the running app                                     |

## How it is built

React 19, TypeScript in strict mode and Vite, with React Router and Zod. Styling is CSS Modules over a set of custom properties. There is no component library, no backend and no analytics.

```
src/
  content/    Exercises, cues, topics and guidance, as typed data
  engine/     Pure functions: sessions, grading, insights, recommendations
  state/      Schema, storage, reducer and sample data
  surfaces/   The simulated screens, for examining and for reviewing
  components/ Shared interface pieces
  pages/      One file per route
  app/        Routes and the page frame
```

Three decisions shape the rest:

- **Content is data.** An exercise is a typed object. Adding one does not involve writing any interface code.
- **Only what the learner did is stored.** Marks, checks and answers are saved, and every result is worked out from the current content. Correcting a piece of feedback corrects it in past results too.
- **One set of screens, two modes.** The email that you examine and the email that comes back with notes are the same component, so the notes always point at what you saw.

## Adding an exercise

Copy an exercise in `src/content/exercises`, change it, and add it to `index.ts`. [Writing an exercise](docs/writing-exercises.md) explains the format and what makes a good one.

The content tests will tell you if a story has a dead end, a note points at something that is not on the screen, an address could be real, or the sound answer can be guessed from its length.

## Testing

`npm test` covers the engine, storage, sample data, the content of every exercise, and the marking component. The browser tests run against the production build on a desktop and a phone. They play exercises through on sound and unsafe paths, refresh part way through, reset and restore a record, complete an exercise using only the keyboard, and scan every screen in every exercise with axe in both appearances. CI runs all of it on each pull request. Changes that reach `main` are published to the online version.

## Data and privacy

Everything you do stays in the browser's local storage. There are no accounts, cookies or trackers, and the production build carries a content security policy that blocks requests to any other host. Clearing the browser's site data deletes the record, so save a backup first if it matters.

The online version is hosted on GitHub Pages, and GitHub [logs the IP addresses of visitors](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection).

Every company, person, address and message is invented. Addresses use the reserved `.example` domain, phone numbers come from the ranges Ofcom sets aside for drama, links go nowhere, and nothing typed is ever collected.

## Limitations

- Records live in one browser. There is no login, no manager's view and no connection to a learning management system.
- The exercises reflect UK practice and one fictional organisation. Reporting contacts should be changed to your own in `src/config.ts` before using it with real staff.
- It has been designed with WCAG 2.2 AA in mind and is scanned automatically, but it has not been formally audited or tested with people who rely on assistive technology.
- It has not been evaluated with real learners, so there is no evidence yet that it changes behaviour.

## Licence

[MIT](LICENSE)
