// Theory in small bites. Every card: a picture or example, one idea, then something to do.
// do: pick (one answer), sort (into buckets), order (into the right sequence), spot (find all that match)
const pick = (q, options, a, why) => ({ type: 'pick', q, options, a, why });
const sort = (q, buckets, items, why) => ({ type: 'sort', q, buckets, items, why });
const order = (q, items, why) => ({ type: 'order', q, items, why });
const spot = (q, items, why) => ({ type: 'spot', q, items, why });
const c = (show, say, todo, more) => ({ show, say, do: todo, more });
const L = (id, title, min, cards) => ({ id: `basics-${id}`, title, min, kind: 'cards', cards });

const why = [
L('bug', 'What a bug really is', 3, [
  c('🧑‍💻 → 🐛 → 💥', 'Dan types > instead of >= (**error**). The code is now wrong (**defect**). On Friday a customer cannot pay (**failure**). One story, three words.',
    sort('Which word fits?', ['Error', 'Defect', 'Failure'], [['The developer misread the requirement', 0], ['A wrong line in the code', 1], ['The app shows the wrong total', 2], ['The page crashes for a user', 2]], 'People make errors. Errors put defects in the code. Defects can cause failures.')),
  c('😴 🐛', 'A defect can sleep for years. It becomes a failure only when somebody runs that code with the right data.',
    pick('February 29 breaks the report. When does it fail?', ['Every day', 'Only when somebody runs it on that date', 'Never, it is only a date'], 1, 'That is why testers choose unusual data on purpose: to wake the bug up before a customer does.')),
  c('🌧️ 📡', 'Not every failure is a bug in the code. Wrong configuration, a dead network or bad test data can look the same.',
    pick('A test fails. What do you do first?', ['Report a bug', 'Check that the environment and the data are right', 'Run it ten times until it is green'], 1, 'Two minutes of checking save the team a false alarm.'), 'ISTQB also says **root cause**: the reason behind the error, such as an unclear requirement. Fix the root cause and a whole family of bugs disappears.'),
]),
L('principles', 'The seven principles', 5, [
  c('🔦', 'You search a dark room and find two spiders. You can say "there are spiders". You can never say "there are none". **Testing shows bugs, it cannot prove their absence.**',
    pick('All 300 tests are green. What can you say?', ['The app has no bugs', 'We found no bugs in what we tested', 'We can stop testing for ever'], 1, 'Be exact with this sentence in meetings. It protects you and your team.')),
  c('🔢 × 🔢 × 🔢 = ∞', 'A form with 10 fields and 10 values each has 10 billion combinations. **Testing everything is impossible.** You choose by risk.',
    pick('What do you test most?', ['What is easiest', 'What hurts most if it breaks', 'Whatever is on top of the list'], 1, 'Risk = how likely it is × how bad it is.')),
  c('💸', 'A mistake found in a requirement costs a conversation. The same mistake in production costs a weekend. **Test early.**',
    order('From cheapest to most expensive place to find a bug:', ['In the requirement', 'In the code review', 'In the test environment', 'In production'], 'This is what people mean by "shift left".')),
  c('🐛🐛🐛 📦 🐛', 'Bugs live in groups: 80% in 20% of the modules. **They cluster.** And if you always run the same tests, they stop finding anything: tests **wear out**.',
    spot('Which are good reactions?', [['Test more around the place where you found a bug', true], ['Change and refresh old tests now and then', true], ['Only repeat the same script each sprint', false], ['Skip a module because it had many bugs', false]], 'Where you find one bug, look for its friends.')),
  c('🏦 🎮', 'You do not test a bank like a game: **it depends on the context.** And a bug-free app that nobody needs is still a failure: that is the **absence-of-defects fallacy**.',
    pick('Zero open bugs, but users hate the new menu. Is the quality good?', ['Yes, zero bugs', 'No, it does not solve their problem', 'Quality is only for testers'], 1, 'You now know all seven: presence of defects, not exhaustive, early, clusters, wear out, context, absence fallacy.')),
]),
L('qa-qc', 'QA, QC, right and useful', 3, [
  c('👩‍🍳 🍲', 'Tasting the soup is **quality control** (the product). Writing a better recipe so every soup is good is **quality assurance** (the process).',
    sort('QA or QC?', ['Quality assurance', 'Quality control'], [['Running tests on a build', 1], ['Agreeing on a definition of done', 0], ['Checking the total on a receipt', 1], ['Adding code reviews to the process', 0]], 'Testing is mostly quality control. The job title says QA, but you do both.')),
  c('📐 🙋', '**Verification**: did we build it right, as specified? **Validation**: did we build the right thing, what people need?',
    sort('Which one?', ['Verification', 'Validation'], [['Compare the screen with the specification', 0], ['Watch a real user try the app', 1], ['Review a requirement for mistakes', 0], ['The client tries it before go-live', 1]], 'You need both. A perfect build of the wrong idea helps nobody.')),
]),
];

const kinds = [
L('levels', 'The test pyramid', 4, [
  c('🔺 UI\n🔷🔷 API\n🟩🟩🟩🟩 Unit', 'Many small fast tests at the bottom, a few big slow ones on top. That is the **test pyramid**.',
    order('From fastest to slowest:', ['Unit test of one method', 'API test of one endpoint', 'UI test of the whole purchase'], 'A bug that a unit test can catch should not wait for a UI test.')),
  c('🧱 → 🔗 → 🏠 → 🙋', 'Four levels: **component** (one piece), **integration** (pieces together), **system** (the whole app), **acceptance** (does it work for the client?).',
    sort('Which level?', ['Component', 'Integration', 'System', 'Acceptance'], [['One Java class with JUnit', 0], ['Our API talks to the bank API', 1], ['Buy lunch from start to end', 2], ['The client checks it before go-live', 3]], 'The question changes with each level, and so does the person who usually does it.')),
  c('🍦', 'Some teams have it upside down: hundreds of UI tests and almost no unit tests. It is called the **ice cream cone**.',
    pick('What is the usual pain?', ['The build is slow and flaky', 'Too few browsers', 'Too much documentation'], 0, 'If you see it in a project, do not judge. Move one test at a time to a lower level.')),
]),
L('types', 'What it does, how well', 3, [
  c('🚗', 'The car drives: **functional**. It is quiet, safe and fast: **non-functional**.',
    sort('Sort them:', ['Functional', 'Non-functional'], [['Login refuses a wrong PIN', 0], ['The page loads in under 2 s', 1], ['A screen reader can read the form', 1], ['The discount is calculated correctly', 0], ['It survives 5,000 users', 1]], 'Non-functional requirements are often missing from a story. Ask: "How fast? How many users? Who may see it?"')),
  c('⬛ ⬜', '**Black box**: you see only inputs and outputs. **White box**: you look at the code. Both are useful, and they find different bugs.',
    pick('You read an if-statement and write a test for each branch. That is…', ['Black box', 'White box', 'Exploratory'], 1, 'With your Java you can now do both.')),
]),
L('regression', 'Smoke, retest, regression', 4, [
  c('💨 🔌', 'Plug it in: does smoke come out? A **smoke test** is a quick check that the build is worth testing at all.',
    pick('The smoke test fails: nobody can log in. What now?', ['Test the other 200 cases anyway', 'Stop, tell the team, wait for a new build', 'Log it as a minor bug'], 1, 'Testing a dead build is a waste of a day.')),
  c('🐛 🔧 ✅', 'The bug is fixed. You repeat the same steps: that is a **retest** (or confirmation test).',
    pick('And what is regression testing?', ['The same as a retest', 'Checking that everything else still works after the change', 'Testing old versions'], 1, 'Retest: is the bug gone? Regression: did the fix break something else?')),
  c('📅 Friday 15:00', 'A new build arrives with one fix. You have two hours.',
    order('Put your afternoon in order:', ['Smoke test', 'Retest the fix', 'Regression around the fix', 'Exploratory testing if there is time'], 'Most important first. If the time runs out, you have already done what matters most.')),
]),
L('static', 'Testing without running', 3, [
  c('📄 🔍', '"The user gets a discount for large orders." How large? How much? You found two bugs, and nobody has written any code. That is **static testing**.',
    spot('Find the unclear words:', [['The page loads quickly', true], ['The PIN has 4 digits', false], ['Show an appropriate message', true], ['Amounts from 10 to 500 lei', false], ['Support all modern browsers', true]], 'Fast, appropriate, modern, user-friendly: every such word is a question for the Product Owner.')),
  c('👀 👀', 'Two people read the same code or requirement: a **review**. Tools that check code without running it do **static analysis**.',
    pick('Which bug can static testing find best?', ['A slow database', 'A contradiction between two requirements', 'A crash with 5,000 users'], 1, 'Reviews find missing and contradicting things. Dynamic tests find wrong behaviour.')),
]),
];

const design = [
L('partitions', 'Equivalence partitions', 4, [
  c('👶 | 🧒 | 🧑 | 👴', 'Tickets: under 6 free, 6 to 17 half price, 18 and older full. Is testing age 30 **and** 31 useful? No, they are the same group. One value per group is enough.',
    pick('How many groups of valid ages are there?', ['1', '3', '18'], 1, 'These groups are **equivalence partitions**: every value inside is treated the same way.')),
  c('✅ 6–17   ❌ -1   ❌ "abc"', 'Invalid values are partitions too: negative, letters, empty.',
    spot('Amount: 10 to 500. Choose one value for each different partition:', [['5 (too small)', true], ['250 (valid)', true], ['251 (valid)', false], ['900 (too large)', true], ['"ten" (not a number)', true]], '250 and 251 are in the same partition. The second one tells you nothing new.')),
]),
L('boundaries', 'Boundary values', 4, [
  c('9 | 10 ……… 500 | 501', 'Bugs sit on the edges, because < and <= are easy to mix up. So test **right at the edge** and **one step outside**.',
    spot('Allowed: 10 to 500. Which values are boundary tests?', [['9', true], ['10', true], ['255', false], ['500', true], ['501', true], ['1000', false]], 'Two values on each edge: 9 and 10, 500 and 501.')),
  c('📏 0.01', 'What is "one step"? For whole lei it is 1. For money with bani it is 0.01. For dates it is one day.',
    pick('Up to 200.00 lei is allowed. The first invalid value is…', ['201', '200.01', '200.1'], 1, 'If you test only 201, you miss a bug between 200.01 and 200.99.')),
  c('0 · 1 · many', 'Lists have edges too: no item, one item, many items, the maximum.',
    pick('A list shows 20 items per page. The most interesting numbers?', ['5, 10, 15', '0, 1, 20, 21', '100, 200, 300'], 1, 'Empty, single, exactly full, first item on page two.')),
]),
L('tables', 'Decision tables', 4, [
  c('🟢 active + 💰 money = ✅\n🟢 active + 🚫 no money = ❌\n🔴 blocked + 💰 money = ❌', 'When several conditions work together, write a table. Every column is a combination, and every combination is a test.',
    pick('3 yes/no conditions. How many combinations?', ['3', '6', '8'], 2, '2 × 2 × 2 = 8. With 4 conditions it is already 16.')),
  c('🔴 → ❌ always', 'If the card is blocked, the money does not matter. You can **merge** those columns.',
    pick('Why does the table help in a refinement?', ['It looks professional', 'It shows the combination nobody thought about', 'It replaces the tests'], 1, '"Blocked card, valid coupon, birthday discount: what happens?" Silence in the room. You have found a gap.')),
]),
L('states', 'State transitions', 4, [
  c('🆕 → 🟢 ⇄ 🔴 → ⚫', 'A card is new, active, blocked or closed. Arrows show the allowed moves. Everything **without** an arrow must be impossible.',
    pick('The most forgotten test?', ['New → active', 'Closed → active', 'Active → blocked'], 1, 'Forbidden moves. People test what should work and forget what must not.')),
  c('🔴 PIN ❌ ❌ ❌', 'Three wrong PINs block the card. The state depends on **history**, not only on the last input.',
    spot('Good tests for this rule:', [['Wrong, wrong → still active', true], ['Wrong, wrong, right, wrong → still active', true], ['Wrong, wrong, wrong → blocked', true], ['Right PIN once', false]], 'You will automate exactly this one in the JUnit chapter.')),
]),
L('explore', 'Exploratory testing', 4, [
  c('🗺️ ⏱️ 60 min', 'No script, but not random either. You have a mission, a time limit and notes. That is a **charter**: "Explore top-up with strange amounts to find money bugs."',
    pick('Which is a good charter?', ['Test the app', 'Explore login on a slow network to find broken error messages', 'Click everything'], 1, 'Target + how + what you are looking for.')),
  c('👃', 'Experience tells you where it smells: empty fields, emojis in names, the back button, double clicks. This is **error guessing**.',
    spot('Good attacks on a name field:', [["O'Brien", true], ['Empty', true], ['Ana', false], ['300 characters', true], ['😀', true], ['Ștefăniță', true]], 'Romanian letters break more systems than you would think.')),
]),
L('coverage', 'Coverage is not quality', 3, [
  c('🖍️ 85%', '**Statement coverage**: how many lines ran during the tests. **Branch coverage**: did every if go both ways?',
    pick('A test calls a method but checks nothing. Coverage?', ['0%', 'It counts as covered', 'It is an error'], 1, 'The line ran, so it is green. Nobody checked the result.')),
  c('100% ≠ 🏆', 'Low coverage tells you where nobody has looked. High coverage does not tell you that the tests are good.',
    pick('What tells you more about the quality of tests?', ['Number of tests', 'Do they fail when I put a bug in the code?', 'Lines of test code'], 1, 'This is mutation testing. It is how this course checks your tests.')),
]),
];

const daily = [
L('severity', 'Severity and priority', 4, [
  c('💥 vs ⏰', '**Severity**: how bad is it? **Priority**: how soon do we fix it? Usually the tester suggests the severity, and the Product Owner decides the priority.',
    sort('What is it about?', ['Severity', 'Priority'], [['The app crashes', 0], ['Fix it before the demo tomorrow', 1], ['Data is lost', 0], ['It can wait for the next release', 1]], 'Impact is a fact. Urgency is a decision.')),
  c('🏷️ Company name misspelled on the home page', 'Nothing breaks, but everybody sees it. **Low severity, high priority.**',
    pick('And the reverse: high severity, low priority?', ['Payments fail for everyone', 'A crash in an export that one person uses once a year', 'A wrong colour'], 1, 'Terrible when it happens, but it can wait. A favourite interview question.')),
]),
L('lifecycle', 'The life of a bug', 4, [
  c('🆕 → 📋 → 🔧 → 🧪 → ✅', 'New, triaged, in progress, ready for test, closed. The names change from team to team, the idea does not.',
    order('Put them in order:', ['New', 'Assigned', 'Fixed', 'Retested', 'Closed'], 'The tester closes the bug, after the retest. If it is still there: reopened.')),
  c('🙅 "Cannot reproduce"', 'The developer sends it back. It is not personal: something in your report is missing.',
    spot('What helps?', [['Exact steps with the test data', true], ['Build number and environment', true], ['"It works badly"', false], ['A log or a video', true], ['How often it happens: 3 of 10', true]], 'You train this in "A day at work".')),
]),
L('cases', 'Test cases, Jira and Xray', 4, [
  c('📝 Given → When → Then', 'A test case has preconditions, steps, data and an **expected result**. Without the expected result it is only a walk through the app.',
    pick('Which expected result is good?', ['It works', 'The balance goes from 100.00 to 70.00 lei', 'The page looks fine'], 1, 'Two people must come to the same verdict.')),
  c('🗂️ Jira + Xray', 'Jira holds stories and bugs. **Xray** adds testing to it: *Test*, *Test Set* (a group), *Test Plan* (what for this release), *Test Execution* (one run with results).',
    sort('Which Xray issue?', ['Test', 'Test Plan', 'Test Execution'], [['Steps for "pay with a blocked card"', 0], ['Everything we check for release 4.2', 1], ['Tuesday\'s run on build 412', 2], ['Results: 40 passed, 2 failed', 2]], 'The link from a story to its tests and bugs is called **traceability**.')),
  c('☑️', 'Not everything needs detailed steps. For an experienced team a **checklist** is often enough and quicker to maintain.',
    pick('When are detailed steps worth it?', ['Always', 'When others must repeat it exactly, or an audit asks for it', 'Never'], 1, 'Payments often have audits, so expect more detail there.')),
]),
L('scrum', 'A tester in Scrum', 4, [
  c('📅 2 weeks', 'Planning at the start, a daily every morning, review and retrospective at the end. In between: refinement of what comes next.',
    sort('Which meeting?', ['Refinement', 'Daily', 'Review', 'Retrospective'], [['"What happens when the card is blocked?"', 0], ['"I am stuck, the test environment is down"', 1], ['Show the finished feature to the client', 2], ['"Let us change how we do code reviews"', 3]], 'Refinement is your most valuable hour: every question there is a bug that never gets written.')),
  c('✅ Definition of Done', 'A list that the team agrees on: reviewed, tested, documented. A story is done when **all** of it is true.',
    pick('"The code is finished, only testing is missing." Is it done?', ['Yes', 'Almost: 90%', 'No'], 2, 'There is no 90% done. Say it in a friendly way, but say it.')),
  c('🗣️ 30 seconds', 'Your daily in three sentences: what I found out, what I do today, what blocks me.',
    pick('The best update?', ['"Yesterday I tested, today I test"', '"Refunds are tested, one critical bug (NIB-31). Today: exports. I need test data from Dan."', '"I had five meetings"'], 1, 'Result, plan, need.')),
]),
L('criteria', 'Acceptance criteria', 3, [
  c('Given a blocked card\nWhen Ana pays 30 lei\nThen the payment is refused\nAnd the balance stays the same', 'This format is called **Gherkin**. Everyone can read it, and tools such as Cucumber can run it.',
    order('Build a scenario:', ['Given Ana has 100 lei', 'When she pays 30 lei', 'Then her balance is 70 lei'], 'Given = the situation. When = one action. Then = what you can check.')),
  c('❓❓❓', 'Good questions before the work starts: What if it fails? Who may do this? What is the limit? What about old data?',
    pick('The story says "Users can export payments". Your first question?', ['Which colour is the button?', 'Which users, which period, which format, and how many rows at most?', 'When is it finished?'], 1, 'Four short questions, and at least two of them will surprise somebody.')),
]),
L('risk', 'Not enough time', 3, [
  c('🎲 × 💥', 'Risk = **likelihood × impact**. New, complex, changed code is more likely to break. Money and data hurt most.',
    order('Test in this order (one day only):', ['New payment flow', 'Changed login page', 'Old help page'], 'New + money first. Unchanged and harmless last.')),
  c('🚦', '"Can we release?" You do not decide alone. You describe the risk, and the Product Owner decides.',
    pick('The best answer?', ['"No."', '"Yes, probably."', '"Payments are tested. Refunds are not: 2 hours of work. Risk: wrong amounts. We could release with refunds switched off."'], 2, 'Facts, risk, options. This makes you a partner and not a gate.')),
]),
L('reporting', 'Plan and report', 3, [
  c('🗺️ → 🚶 → 📊', 'The **test plan** says what, how, who, when. The **test report** says what we found and what it means.',
    spot('What belongs in a short report?', [['What was tested and what was not', true], ['Open critical bugs', true], ['A recommendation', true], ['Every single step you clicked', false]], 'The part "what was not tested" is the most honest and the most useful line.')),
  c('🚪', '**Entry criteria**: when may we start (build deployed, data ready). **Exit criteria**: when may we stop (no open critical bug, all high risks tested).',
    pick('Which is an exit criterion?', ['The test environment works', 'No open critical bugs', 'The tester is tired'], 1, 'Agree on it before the sprint, not on the last evening.')),
]),
];

const systems = [
L('request', 'What happens after Enter', 4, [
  c('🧑 → 🌐 → 🖥️ → 🗄️', 'The browser finds the server (**DNS**), opens a safe line (**HTTPS**) and sends a **request**. The server asks the database and sends a **response**.',
    order('Put the trip in order:', ['DNS finds the address of the server', 'The browser sends a request', 'The server reads the database', 'The response comes back', 'The browser draws the page'], 'A classic interview question. You now have the short answer.')),
  c('🔎 F12', '**DevTools** show this trip. The Network tab lists every request with its status and content.',
    pick('The screen shows an empty list. The API answered with 12 items. Where is the bug?', ['Backend', 'Frontend', 'Database'], 1, 'The data arrived, but the page did not draw it. Look in the Console for a red line.')),
  c('📺 | ⚙️ | 🗄️', '**Frontend**: what you see. **Backend**: rules. **Database**: memory.',
    sort('Where would you look first?', ['Frontend', 'Backend', 'Database'], [['Button outside the screen on a phone', 0], ['The API calculates a wrong fee', 1], ['Two rows for the same payment', 2], ['The API answers with 500', 1]], 'A report with the right layer goes straight to the right person.')),
]),
L('http', 'HTTP in five minutes', 4, [
  c('GET 👀  POST ➕\nPUT 🔁  PATCH ✏️  DELETE 🗑️', 'The **method** says what you want: read, create, replace, change a part, delete.',
    sort('Which method?', ['GET', 'POST', 'PATCH', 'DELETE'], [['Show my card', 0], ['Make a new payment', 1], ['Change only my phone number', 2], ['Remove a saved place', 3]], 'GET must never change anything. If it does, that is a bug.')),
  c('2xx 🙂  3xx ↪️  4xx 🫵  5xx 🔥', '2: it worked. 3: go somewhere else. 4: **you** made a mistake. 5: **the server** broke.',
    sort('Which code?', ['200', '401', '403', '404', '500'], [['Here is your card', 0], ['Who are you? Log in', 1], ['I know you, but this is not yours', 2], ['There is no such card', 3], ['The server crashed', 4]], '401 and 403 get mixed up all the time. Not you, not any more.')),
  c('200 {"error": "failed"}', 'The status says "fine", the body says "failed". Some APIs really do this.',
    pick('What do you check in an API test?', ['Only the status', 'Status, body and what changed in the system', 'Only the body'], 1, 'Status, body, headers when they matter, and the state afterwards.')),
]),
L('environments', 'Dev, test, UAT, prod', 3, [
  c('🧪 → 🎭 → 🌍', 'The same app in several places: **dev** (chaos), **test** (yours), **UAT** or staging (the client looks), **production** (real people, real money).',
    order('A change travels through:', ['Dev', 'Test', 'UAT', 'Production'], 'Always write in the bug report where you saw it.')),
  c('"It works on test!"', 'Environments differ: configuration, data, versions, load.',
    spot('Usual reasons why it fails only in production:', [['Different configuration', true], ['Much more data', true], ['Another version of a service', true], ['The bug does not like you', false]], 'Ask: "What is different there?" That is often half of the solution.')),
  c('🙅 📋', 'Never copy real customer data into a test environment. In the EU, **GDPR** protects it. Use invented or masked data.',
    pick('You need 500 customers for a test. You…', ['Export them from production', 'Generate invented people', 'Ask your friends for their data'], 1, 'If you see real data in a test system, tell somebody. That is a finding too.')),
]),
L('ci', 'The pipeline', 4, [
  c('git push → 🏗️ → 🧪 → 📦 → 🚀', 'Each push starts a robot: it builds, tests and deploys. **CI** = integrate and test all the time. **CD** = deliver automatically.',
    order('A normal pipeline:', ['Get the code', 'Build it', 'Run the unit tests', 'Deploy to the test environment', 'Run the API and UI tests'], 'Fast checks first: when a unit test fails, nobody needs to wait for the UI tests.')),
  c('🔴', 'The build is red. Before you say "flaky", **read the log**: first the first error, then the rest.',
    pick('One test fails now and then. The best plan?', ['Run it again until it is green', 'Find the race, or put it in quarantine with a ticket', 'Delete it quietly'], 1, 'A team that is used to red builds misses the real one.')),
  c('🌿 → 🔍 → 🌳', 'You work on a **branch**, open a **pull request**, somebody reviews it, and it goes into main.',
    pick('Your tests belong…', ['On your own laptop', 'In the same repository, with a review', 'In an email'], 1, 'Test code is code. It gets reviews, clear names and care.')),
]),
];

const special = [
L('payments', 'How a card payment works', 5, [
  c('💳 → 🏪 → 🏦 → ✅', '**Authorisation**: the bank says yes and reserves the money. **Capture**: the shop takes it. **Settlement**: the money really moves, often a day later.',
    order('Put them in order:', ['Authorisation', 'Capture', 'Settlement'], 'This is why a payment can be "approved" while the money has not arrived yet.')),
  c('↩️', '**Reversal**: cancelled before the money moved. **Refund**: the shop gives it back. **Chargeback**: the customer complains to the bank, and the bank takes it back.',
    sort('Which one?', ['Reversal', 'Refund', 'Chargeback'], [['The cashier cancels at once', 0], ['You return the shoes next week', 1], ['You do not recognise the payment and call the bank', 2]], 'Three words, three different money flows, three sets of tests.')),
  c('🖱️🖱️ → 💸💸?', 'The network is slow, the app sends the payment again. An **idempotency key** tells the server: "This is the same payment, do not charge twice."',
    pick('Same key, sent twice. Correct?', ['Two payments', 'One payment, and the second answer shows the first result', 'An error 500'], 1, 'Try it for real in the API Lab: the orders endpoint supports it.')),
  c('🍎 ✅  👟 ❌', 'Meal cards have rules: only food shops, a daily limit, sometimes only on working days. Shops have a category code, the **MCC**.',
    spot('Good tests for a meal card:', [['A shoe shop is refused', true], ['Exactly the daily limit', true], ['A payment at 23:59 and one at 00:01', true], ['The colour of the card', false], ['Two payments at the same moment', true]], 'When does the "day" begin, and in which time zone? Nice question for the first week.')),
]),
L('performance', 'Fast enough?', 3, [
  c('🧍 → 🧍🧍🧍 → 🌊', '**Load**: the expected number of users. **Stress**: more, until it breaks. **Spike**: suddenly many. **Soak**: normal load for many hours.',
    sort('Which one?', ['Load', 'Stress', 'Spike', 'Soak'], [['A normal lunch hour', 0], ['Find the breaking point', 1], ['Everyone gets the money at 9:00', 2], ['48 hours without a restart', 3]], 'Soak tests find memory leaks. Tools: JMeter (Java), k6, Gatling.')),
  c('⚡⚡⚡⚡⚡⚡⚡⚡⚡🐌', 'Nine answers take 100 ms and one takes 10 s. The average is about 1 s, which describes nobody. **p95 = 300 ms** means: 95% of requests are faster than that.',
    pick('Why percentiles?', ['They look better', 'Averages hide the slow ones', 'They are easier to calculate'], 1, 'One slow request out of twenty is an unhappy customer out of twenty.')),
]),
L('a11y', 'Usable for everyone', 3, [
  c('⌨️ Tab Tab Enter', 'Put the mouse away. Can you still pay? Do you see where you are? That is a two-minute **accessibility** test.',
    spot('Find the problems:', [['A button without a name, only an icon', true], ['Errors shown only in red', true], ['A label for every field', false], ['Light grey text on white', true], ['Focus is visible', false]], 'The standard is **WCAG**. In the EU, the Accessibility Act makes it law for many services.')),
  c("getByRole('button', { name: 'Pay' })", 'If your Playwright test cannot find the button by its role and name, a screen reader cannot either.',
    pick('So a failing getByRole can mean…', ['Playwright is broken', 'You have found an accessibility bug', 'Use CSS instead, always'], 1, 'Good locators test accessibility for free.')),
]),
L('ai', 'Working with AI', 3, [
  c('🤖 ✍️', 'AI writes test ideas, code and texts quickly. It also invents things with full confidence. You stay responsible.',
    spot('Good uses:', [['"Give me 20 edge cases for this form"', true], ['Explain an error message', true], ['Paste customer data into a public chat', false], ['Commit generated tests without reading them', false]], 'Ask about the rules of your company before you paste anything.')),
  c('🟢 🤔', 'AI writes a test, and it is green. Is it good?',
    pick('How do you check?', ['Green is green', 'Break the code on purpose and see if it turns red', 'Ask the AI if it is sure'], 1, 'You already have the habit from this course: a test must be able to fail.')),
]),
];

export default {
  id: 'basics', name: 'QA essentials', short: 'Essentials', icon: '🧠', href: '#/basics',
  tagline: 'The theory, in small bites. One picture, one idea, one thing to do. About 3 minutes each.',
  chapters: [
    { name: 'Why we test', about: 'Bugs, principles, QA and QC', missions: why },
    { name: 'Kinds of testing', about: 'Levels, types, regression, reviews', missions: kinds },
    { name: 'Designing tests', about: 'Partitions, boundaries, tables, states', missions: design },
    { name: 'The daily job', about: 'Severity, Jira and Xray, Scrum, risk', missions: daily },
    { name: 'How systems work', about: 'HTTP, layers, environments, CI', missions: systems },
    { name: 'Special topics', about: 'Payments, performance, accessibility, AI', missions: special },
  ],
};
