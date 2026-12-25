# Contributing to QA Practice

Thanks for helping other testers learn. Most contributions are content: a new question, a better explanation, a new API test case. You only need to edit JSON.

## Ground rules for content

1. **Write original content.** Never copy questions from ISTQB sample exams, real exams, paid courses or other question banks. Using the public syllabus to decide *what* to ask is fine; the wording must be yours.
2. **One clearly correct answer.** Distractors should be plausible but wrong. Avoid "all of the above" and "none of the above".
3. **Explain why.** The explanation should teach: why the answer is right and, when useful, why a tempting option is wrong.
4. **Neutral and global.** No company names from real employers or customers, no personal data. Use `example.com` for emails.
5. **English** for now. Translations are welcome as a separate discussion first.

## Add a multiple-choice question

Open the topic file in `content/questions/` and add an object to `questions`:

```json
{
  "id": "static-testing-011",
  "question": "Which review type ...?",
  "options": ["...", "...", "...", "..."],
  "answer": 2,
  "explanation": "..."
}
```

- `id`: topic file name + next number. Ids must be unique and never reused.
- `options`: 2 to 6 answers. The app shuffles them, so the position doesn't matter.
- `answer`: zero-based index of the correct option in `options`.

To add a **new topic**, create a new file with `category`, `order`, `description`, `syllabus` and `questions`. Optional fields:

- `track`: `shared` (default), `web` or `game`.
- `level`: `core` (default, for testers) or `lead` (for QA leads and test managers). Lead topics show under the **QA lead** filter.

Interview files in `content/interview/` accept the same `track` and `level` fields.

## Add an interview question

Add to a file in `content/interview/`:

```json
{ "id": "iq-api-006", "question": "...", "keyPoints": ["...", "..."] }
```

## Add an API Lab test case

Add to `content/api-lab/suite.json`:

```json
{
  "id": "lab-orders-12",
  "group": "Orders",
  "type": "negative",
  "title": "Quantity sent as a string",
  "request": { "method": "POST", "path": "/orders", "auth": "alice", "body": { "productId": 1, "quantity": "2" } },
  "expect": { "status": 422, "body": { "details.0.field": "quantity" } },
  "explanation": "Why a tester should check this and what the right behaviour is."
}
```

- `type` is `happy` (valid request, expected success) or `negative` (invalid request, expected controlled failure).
- `auth`: `alice`, `bob`, `admin` or `expired`. Leave it out for no token.
- `expect.body` uses dot paths (`items.0.category`). Values are compared exactly, or use `{ "exists": false }`, `{ "type": "string" }`, `{ "contains": "text" }`, `{ "minLength": 1 }`.
- `before` (optional): requests sent first to set up state. These cases run only in the in-app runner.

If your case needs new API behaviour, change `src/mock-api/sandbox.js` in the same pull request.

## Check your change

```bash
npm install
npm run validate   # checks every content file
npm test           # runs the API Lab suite against the sandbox
npm run dev        # see it in the app
```

CI runs the same checks plus the Playwright UI tests on every pull request.

## Code changes

Bug fixes and features are welcome too. Please open an issue first for bigger changes. Keep the app usable without an account, keep it accessible (keyboard, screen readers, contrast) and keep hosting free.

## Changing the course

Missions live in `src/course/<track>/`. Each one has an `id`, `title`, `min` (minutes), `idea`, `task`, `starter`, `solution`, `hints` and `why`.

- Keep it short: one idea, an example, then something to do. Simple English.
- Use invented companies and data only.
- For `kind: 'tests'`, `sut` holds the code under test. `Lab.bug` switches the planted bugs that are listed in `mutants`.
- Open `/#/verify` in the app: every solution must pass and every starter must fail. The end-to-end tests check the same.

### Programming from zero

A guided mission in `src/course/code/m1.js` to `m8.js` has five steps: `look` (a program and a question about its output), `idea`, `change`, `write`, and `work` + `uni` (why it matters, and the academic name).

- `concept` names the one idea it teaches. Every idea has an entry in `src/course/healer/concepts.js`: what it `needs`, one sentence, and two quick questions.
- `task.cases` runs the program with an `input` and compares the output. `checks` calls methods. `must` and `mustNot` are style rules.
- Texts are short: at most 75 words for an idea and 55 for a task. `npm test` counts them.
- `[[word]]` or `[[text|word]]` shows a tooltip. The word must be in `words.js`.
- `/#/verify` runs every example, quick question, solution and starter with the real compiler.

#### The "Play" step

A mission may start with `play`: up to six screens with something to touch, before any real code. The texts are in `src/course/code/play/`, one file per module.

- Order of the screens: a picture or an everyday object first, then the rule, then one screen that prepares the usual mistake, and at the end `recap`, with the picture next to the code.
- One idea per screen, at most 35 words. Every wrong answer gets its own short reason. Nobody loses points.
- Kinds for ideas: `order` (put lines in order), `knobs` (switch parts of a program), `boxes` (be the computer), `sort`, `fold` (tap the next operation), `share` (division and remainder), `pipe` (build a belt of machines), `spot` (tap the right place), `line` (which numbers are true), `recap`.
- Kinds for what is inside: `memory` (names, arrows, objects and running methods, step by step), `bits`, `halve` (binary search), `bubble` (sorting), `stream`.
- Kinds for SQL, in `src/course/sql/play.js`: `rows` (tap the rows a query returns), `query` (switch parts of a query), `match` (do a join by hand).
- The rules are in `kinds.js`, with a comment for each kind that explains its fields. The pictures are in `Views.jsx` and `Pictures.jsx`.
- `/#/verify` ("Test play 1" to "8") runs the programs behind the screens with the real compiler, and `npm test` runs the SQL ones with real SQLite. `sort` and `pipe` are checked by people.
- Try each screen at 375 pixels: the important thing should be visible without scrolling.

## Games

A game is a folder in `src/games/` and one line in `src/games/index.js`. Its levels are data, and stars, level map, hints and drafts come from `kit.jsx`.

- **Silk's Night Shift:** maps are text. A level needs a program that survives all its nights, and `par` is the size of a short one.
- **The Lineup:** the clues must lead to exactly one person in both cities, and to a different one in each. `tests/lineup.test.js` checks that, and that no clue is there for nothing.
- **Bug Defense:** `sut` is the program, `Lab.bug` switches the planted bugs. `par` is the number of test runs that is enough.
- Level ids are saved with the learner's stars, so never change or reuse one. `e2e/games.spec.js` and `e2e/night.spec.js` play every level with the real engines.
