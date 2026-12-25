# QA Practice

A free, open-source, hands-on course: programming from zero, then everything a software tester needs. Java, Playwright + TypeScript, SQL, web security (CTF), testing theory and everyday work situations. Plus exam practice, interview questions and a sandbox API.

**Live:** https://qa-practice.vercel.app

![CI](https://github.com/LucanF/qa-practice/actions/workflows/ci.yml/badge.svg)

## The course

201 short missions (2 to 15 minutes). One step at a time, one idea per screen, and progress is saved after each one.

| Track | Missions | What you do |
| --- | --- | --- |
| 🌱 **Programming from zero** | 52 | For people who never wrote code. Guess, see, change, write, in real Java, with a terminal beside the lesson. |
| 🧠 **QA essentials** | 28 | The theory in small bites: a picture, one idea, one thing to do. |
| ☕ **Java** | 60 | From the first line to JUnit 5, REST Assured and Selenium style suites. Real `javac`, running in your browser. Your tests must catch planted bugs. |
| 🎭 **Playwright + TypeScript** | 15 | Tests against a practice app and copies of it with planted bugs. |
| 🗄️ **SQL** | 13 | Real SQLite in the browser. |
| 🚩 **CTF** | 20 | Break into a simulated staging site with a small browser, request, cookie and decoder tools. No request leaves the page. |
| 💼 **A day at work** | 13 | Bug reports, short messages, decisions. |

`#/map` shows all skills and where you are. **Focus** hides everything except the exercise.

In the browser, JUnit, REST Assured and Selenium are small stand-ins with the same method names, and Playwright is a small copy of its API. To work with the real tools, continue in [`java-lab`](java-lab/README.md) (JDK 21, Maven) and [`playwright-lab`](playwright-lab/README.md).

All companies, people and data in the exercises are invented.

### Programming from zero

8 modules, 48 missions and 4 projects. The guide is on the left, the editor and a terminal on the right, and nothing needs scrolling through documentation.

- **Step by step:** every program can be watched line by line, with its variables, calls and lists (`src/course/java/trace.js`).
- **The learning healer:** it notices which idea a mistake comes from, offers a one-minute fix beside your code (one level down if needed), and asks again after 1, 4 and 11 days. Rules only, no AI (`src/course/healer/`).
- **Words:** underlined words and Java keywords explain themselves in a tooltip.
- **“At university this is called…”:** the academic term in English and Romanian, after you have used the idea.
- **AI tutor:** optional, for signed-in learners. Hints only, never the solution.

- **Play first:** 48 Java and 13 SQL lessons start with a few small things to touch: arrows in the memory, a number line, a sorting belt, a join done by hand. Every claim in them is checked against real Java and real SQLite.

### Games

Three games teach the same skills. Levels are data (`levels.js`), every level is open, and there are three stars to win.

| Game | Levels | What you do |
| --- | --- | --- |
| 🕷️ **Silk's Night Shift** (`#/night`) | 12 | You write real Java, and the spider walks through a server room and catches bugs: from single commands to methods, lists and a maze. The same program has to survive several nights, the line that runs lights up, and the slider rewinds to the moment it went wrong. |
| 🕵️ **The Lineup** (`#/lineup`) | 9 | Twelve suspects and a few clues. You write one SQL query, and whoever does not fit leaves the light. The query must find the thief in a second city too, so typing a name does not help. |
| 🚧 **Bug Defense** (`#/defense`) | 8 | Releases walk to your customers, and some are broken. Every JUnit test you write is a gate. Stop the bugs, and let the good release through. |

## What else is inside

| Section | What you do |
| --- | --- |
| **Exam** | Timed multiple-choice tests (10, 20, 40 or all questions), feedback after each answer or only at the end, score by topic and a review of your mistakes. |
| **Silk** | A small pixel-art spider that hangs beside the page, follows your pointer with its eyes and reacts to right and wrong answers. Click it for a testing tip; hide it from the footer. |
| **Filters** | Pick a track (Web & software QA or Game QA), a role level (Tester or QA lead), a topic (grouped by ISTQB Foundation, Specialist, Game QA and QA lead) and whether to include all questions, only new ones or only the ones you got wrong last time. |
| **Study** | One question at a time with an explanation, filtered by topic. Keyboard friendly (1–4 / A–D, Enter). |
| **Interview Qs** | Open interview questions with the key points a strong answer covers. Rate yourself; weak cards come back first. |
| **API Lab** | A sandbox REST API (ShopLite) with a suite of happy path and negative tests: run the suite, predict the status codes, or send your own requests. Also available over HTTP and as a Postman collection. |

**Topics (25):** fundamentals, testing in the SDLC, static testing, test design techniques, test management, defect management, tool support, Agile testing, automation basics, performance, security, OWASP Top 10, accessibility, mobile, web, API & HTTP, SQL and payment-domain scenarios.

- **Game QA track:** game testing (mechanics, levels, controllers, milestones), game certification & compliance, game graphics & audio, and game localisation.
- **QA lead level:** strategy, risk & estimation; people, triage & reporting; and a Game QA lead topic (certification planning, compliance matrices, live ops). Interview cards for QA leads too.

The structure follows the public [ISTQB CTFL v4.0 syllabus](https://www.istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/) and the public Agile, Test Automation, Performance, Security, Mobile, [Game Testing (CT-GaMe)](https://www.istqb.org/certifications/game-testing/) and [Advanced Test Management (CTAL-TM v3.0)](https://www.istqb.org/certifications/test-manager) syllabi. Game certification questions are based on concepts from the public [XBOX Requirements](https://devdocs.xbox.com/publishing/certification/xbox-requirements) documentation. **All questions are original.** Nothing is copied from ISTQB sample or real exams. QA Practice is not affiliated with ISTQB®.

## Your data

- Progress is stored in your browser (`localStorage`). No account, no tracking.
- Optional: sign in with Google to sync progress across devices. A dialog explains what is stored and links to the terms and the privacy page. Nothing is sent before the learner agrees (`src/lib/consent.js`; raise `CONSENT_VERSION` when the text changes in a way that matters).
- What is stored: the Firestore document `progress/{uid}`. Its `data` is JSON with the progress, the state of each idea (`skills`) and `modules`: missions done, runs, hints and opened solutions per module. Never code. The maintainer can read it in the Firebase console.
- Learners can delete their record and account in **Profile**.

## API Lab sandbox

Base URL: `https://qa-practice.vercel.app/api/v1`

```bash
curl -i -X POST https://qa-practice.vercel.app/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"alice@example.com","password":"Passw0rd!"}'
```

Test accounts, endpoints and error format are listed in the app under **API Lab → API reference**. The HTTP version starts from the same seed data on every request, so writes are never stored. Download the Postman collection from the app or from [`public/shoplite.postman_collection.json`](public/shoplite.postman_collection.json).

## Run locally

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # content + API suite unit tests (Vitest)
npm run test:e2e     # UI tests (Playwright)
BASE_URL=https://qa-practice.vercel.app npx playwright test sandbox-http   # API suite over real HTTP
```

To enable Google sign-in locally, copy `.env.example` to `.env.local` and fill in your Firebase web config (free Spark plan). Then enable **Authentication → Google** and **Firestore**, and publish [`firestore.rules`](firestore.rules).

To try the sign-in without a real project, start the Firebase emulators for Auth (9099) and Firestore (8080) and set `VITE_FIREBASE_EMULATOR=1`.

The AI tutor (`api/tutor.js`) runs on Vercel only. It uses the [AI Gateway](https://vercel.com/docs/ai-gateway) with the deployment's own token, so there is no key to store. Its button shows when the gateway has credit. `TUTOR_MODEL` changes the model.

## Project layout

```
content/questions/*.json   multiple-choice questions, one file per topic
content/interview/*.json   interview questions with key points
content/api-lab/suite.json API Lab test cases (happy path and negative)
src/course/                the course: one folder per track, ui/ has the players
src/course/code/           Programming from zero: m1.js to m8.js, its workspace in ui/
src/games/                 the games: night/, lineup/, defense/, and what they share in kit.jsx
src/course/healer/         ideas, quick questions, and the rules that find and repair gaps
public/nibbl/              the practice app (add ?bug=name for a planted bug)
java-lab/, playwright-lab/ the same skills with the real tools
src/mock-api/              ShopLite sandbox API and the test runner
api/sandbox.js             the sandbox as a Vercel serverless function
api/tutor.js               the AI tutor of “Programming from zero”
scripts/                   content validation and Postman export
e2e/                       Playwright tests
```

## Contributing

New questions, fixes and translations are very welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). Content changes are plain JSON, so you don't need to know React.

## Licence

[MIT](LICENSE). The build also copies [java-wasm](https://www.npmjs.com/package/@live-codes/java-wasm) (OpenJDK's javac and TeaVM; its licence and notices are published next to it in `engines/java/`) and [sql.js](https://github.com/sql-js/sql.js) (MIT). `scripts/copy-engines.mjs` patches the Java worker so that it can compile several files.
