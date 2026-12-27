# Second Look

Cyber security training that puts people in front of realistic workplace messages, calls and screens, lets them look closely, and asks what they would do.

[Try it in your browser](https://alfiehealy.github.io/cyber-training-simulator/). There is nothing to install and no account to create.

![A debrief. The email the learner saw is shown again with numbered notes on what they noticed and what they missed.](docs/screenshots/debrief.png)

## Why it exists

Awareness training often ends in a quiz where the right answer is easy to spot, so people learn to pass the quiz. The harder skill is noticing that something is off while you are busy, and knowing what to do when you are not sure. Second Look is practice for that moment.

It began as a small Python desktop quiz with a timer, points and badges. This version drops all three. A countdown is the attacker's tool, and a points total says nothing about what somebody tends to miss.

## What an exercise is like

You play Jordan, an operations coordinator at a fictional property company in Leeds. Each exercise takes three to seven minutes.

1. **Look.** You get the actual screen: an email, a phone call, a sign-in page, a spreadsheet, the plan of a building. Hovering over a sender or a link shows what is really behind it.
2. **Mark.** Highlight anything that makes you suspicious. Nothing tells you how many things there are to find, and sometimes there are none.
3. **Check.** Look someone up in the directory, open the supplier record, or don't. Checks are optional, as they are at work.
4. **Decide.** Choose what to do and say how sure you are. The story branches from there, and a poor decision can still be recovered.

Afterwards you get the same screens back with notes: what you noticed, what you missed, what was reassuring, and what a sounder choice would have been.

![Part of an exercise. A QR code stuck over a car park sign has been highlighted, and the address it leads to is showing.](docs/screenshots/examine.png)

Some of the situations are genuine. Reporting everything is not a winning strategy, because holding up real work has a cost too.

## What is in it

- Thirteen exercises across five topics: suspicious messages, impersonation and fraud, accounts and sign-in, handling information (including AI tools), and premises and travel
- Branching stories with different endings, and an inbox that draws a new mix of genuine and suspicious messages each time
- A record of which kinds of warning sign you miss, and how often you were right when you were certain
- Suggestions based on your results and your kind of work, with exercises coming back for another go after 3, 14 or 45 days
- Unfinished exercises that survive a refresh
- A printable record, a CSV export, and backup and restore
- Sample data, clearly labelled and kept apart from your own, for looking round
- Light and dark appearance, three text sizes, and full use from a keyboard or a phone

|                                                                                                                |                                                                                                  |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| ![The home page, with an unfinished exercise to carry on with](docs/screenshots/home.png)                      | ![The progress page, showing which warning signs are missed most](docs/screenshots/progress.png) |
| ![An exercise shown as a floor plan, with a stranger waiting at a staff door](docs/screenshots/floor-plan.png) | ![The inbox exercise in dark appearance](docs/screenshots/inbox-dark.png)                        |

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
| `npm run screenshots`                                 | Recapture every image in `docs` from the running app                                          |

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

`npm test` covers the engine, storage, sample data, the content of every exercise, and the marking component. The browser tests run against the production build on a desktop and a phone. They play exercises through on sound and unsafe paths, refresh part way through, reset and restore a record, complete an exercise using only the keyboard, and scan every screen in every exercise with axe in both appearances. CI runs all of it on each pull request.

## Data and privacy

Everything stays in the browser's local storage. There are no accounts, cookies or trackers, and the production build carries a content security policy that blocks requests to any other host. Clearing the browser's site data deletes the record, so save a backup first if it matters.

The online demo is hosted on GitHub Pages, and GitHub [logs the IP addresses of visitors](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection).

Every company, person, address and message is invented. Addresses use the reserved `.example` domain, phone numbers come from the ranges Ofcom sets aside for drama, links go nowhere, and nothing typed is ever collected.

## Limitations

- Records live in one browser. There is no login, no manager's view and no connection to a learning management system.
- The exercises reflect UK practice and one fictional organisation. Reporting contacts should be changed to your own in `src/config.ts` before using it with real staff.
- It has been designed with WCAG 2.2 AA in mind and is scanned automatically, but it has not been formally audited or tested with people who rely on assistive technology.
- It has not been evaluated with real learners, so there is no evidence yet that it changes behaviour.

## Licence

[MIT](LICENSE)
