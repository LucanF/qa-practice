// A day at work: bug reports, short messages and decisions. All names and systems are invented.
const has = (re, ok, tip) => ({ re, ok, tip });

const reports = [
{ id: 'work-bug-receipt', title: 'Bug report: the wrong receipt', min: 8,
  scene: 'You are testing build **4.12.0-rc2** of the Nibbl web app on the **TEST** environment, with Chrome 143 on Windows 11. You pay **45 lei** at Taco Loco. The receipt says **4500 lei**. The balance goes down by 45. You try 10 times and it happens **10 out of 10**.',
  evidence: ['receipt-4500.png', 'network.har: POST /pay → {"amount": 4500, "unit": "bani"}', 'cat-on-keyboard.jpg'], good: [0, 1],
  severity: ['major', 'critical'], priority: ['high'],
  rules: { title: [has(/receipt/i, 'names the place', 'Say where it happens: the receipt.'), has(/4500|100|bani|amount|total|wrong/i, 'names the problem', 'Say what is wrong with it (the amount).')], steps: [has(/taco|pay/i, 'uses the real action', 'Mention the payment.'), has(/45\b/, 'has the test data', 'Include the amount you used: 45 lei.')], expected: [has(/45\b/, 'has the exact value', 'Which value should the receipt show?')], actual: [has(/4500/, 'has the exact value', 'Which value does the receipt show?')], environment: [has(/test/i, 'environment', 'Which environment? TEST.'), has(/chrome/i, 'browser', 'Which browser?')], build: [has(/4\.12/, 'build', 'Copy the build number: 4.12.0-rc2.')], frequency: [has(/10|always|100/i, 'how often', 'How often does it happen? 10 of 10.')] },
  model: 'Receipt shows amount in bani instead of lei (4500 instead of 45)\n\nSteps\n1. Log in as ana@nibbl.test\n2. Open Pay, choose Taco Loco, enter 45\n3. Confirm the payment\n4. Read the receipt\n\nExpected: "Paid 45 lei"\nActual: "Paid 4500 lei". The balance is reduced by 45, which is correct.\n\nTEST, build 4.12.0-rc2, Chrome 143, Windows 11\nReproducible: 10/10\nSeverity: major. Suggested priority: high\nEvidence: screenshot, HAR (the API sends bani, the page prints it as lei)' },
{ id: 'work-bug-sometimes', title: 'Bug report: it happens sometimes', min: 10,
  scene: 'On **UAT**, Android app **7.3.1 (build 2281)**, Pixel 8 with Android 16. You top up **100 lei** and tap **Confirm** twice, quickly. In **3 of 10** tries the card gets **200 lei**. With a single tap it never happens. The log shows two requests within 80 ms, with different idempotency keys.',
  evidence: ['video-double-tap.mp4', 'logcat.txt with two POST /top-up, 80 ms apart', 'holiday-plan.xlsx'], good: [0, 1],
  severity: ['critical'], priority: ['high'],
  rules: { title: [has(/top.?up/i, 'names the place', 'Mention the top up.'), has(/twice|double|200/i, 'names the problem', 'Say that the money is added twice.')], steps: [has(/twice|double|quick|two|2/i, 'has the trigger', 'The quick double tap is the key. Write it down.'), has(/100/, 'has the test data', 'Include the amount: 100 lei.')], expected: [has(/100|once|one/i, 'exact result', 'The card should get 100 lei, once.')], actual: [has(/200|twice/i, 'exact result', 'What happened: 200 lei were added.')], environment: [has(/uat/i, 'environment', 'Which environment? UAT.'), has(/pixel|android/i, 'device', 'Which device and Android version?')], build: [has(/7\.3\.1|2281/, 'build', 'App version and build: 7.3.1 (2281).')], frequency: [has(/3\s*(\/|of|out of|din)\s*10|30\s*%/i, 'how often', 'Write the rate: 3 of 10.')] },
  model: 'Top up is booked twice after a quick double tap on Confirm (3/10)\n\nSteps\n1. Log in on the Android app, note the balance\n2. Top up → 100 lei\n3. Tap Confirm twice, quickly (under about 100 ms)\n4. Check the balance and the history\n\nExpected: 100 lei are added once\nActual: 200 lei are added, two entries in the history\n\nUAT, app 7.3.1 (2281), Pixel 8, Android 16\nReproducible: 3/10 with a double tap, 0/10 with a single tap\nSeverity: critical (money). Suggested priority: high\nEvidence: video, logcat (two POST /top-up 80 ms apart with different idempotency keys)' },
{ id: 'work-bug-api', title: 'Bug report: from the API', min: 8,
  scene: 'On **TEST**, API build **2.8.0**, you use Postman. As Ana (user 7) you call **GET /cards/2**. This card belongs to **Bogdan**. The answer is **200** with his name and balance. It should be **403**. It happens **every time**, also with cards 3 and 4.',
  evidence: ['postman-request-response.json', 'my-password.txt', 'screenshot-of-login-page.png'], good: [0],
  severity: ['critical'], priority: ['high'],
  rules: { title: [has(/card/i, 'names the place', 'Mention the endpoint or "cards".'), has(/other|another|bogdan|access|403|someone|foreign/i, 'names the problem', 'Say that a user can see the card of somebody else.')], steps: [has(/\/cards\/2/, 'has the exact request', 'Write the request: GET /cards/2.'), has(/ana|user 7|token|log ?in/i, 'says who you are', 'As which user do you send it?')], expected: [has(/403/, 'exact status', 'Which status do you expect? 403.')], actual: [has(/200/, 'exact status', 'Which status do you get? 200.')], environment: [has(/test/i, 'environment', 'Which environment? TEST.')], build: [has(/2\.8/, 'build', 'API build 2.8.0.')], frequency: [has(/always|every|100|\d\/\d/i, 'how often', 'It happens every time. Write that.')] },
  model: 'GET /cards/{id} returns cards of other users (missing access check)\n\nSteps\n1. Log in as Ana (user 7) and copy the token\n2. GET /cards/2 with this token (card 2 belongs to Bogdan)\n\nExpected: 403 Forbidden\nActual: 200 OK with the owner and balance of card 2. Same for cards 3 and 4.\n\nTEST, API 2.8.0, Postman\nReproducible: always\nSeverity: critical (personal data, OWASP A01). Suggested priority: high\nEvidence: request and response, token removed' },
];
reports.forEach((m) => { m.kind = 'report'; });

const NO_BLAME = has(/^(?![\s\S]*(your fault|you broke|you always|stupid|why did you|vina ta))/i, 'is friendly', 'Describe the facts, without blame.');
const messages = [
{ id: 'work-msg-blocker', title: 'Message: the test environment is down', min: 4, max: 60, to: '#team-nibbl',
  scene: 'It is 09:40. The TEST environment answers with 503 since 09:15. You cannot test refunds, which must be ready today. Dan from DevOps can restart it.',
  rules: [has(/503|down|not work|unavailable/i, 'says what is wrong', 'Say what happens: TEST is down (503).'), has(/9[:.]15|since/i, 'says since when', 'Since when? 09:15.'), has(/refund/i, 'says what is blocked', 'What is blocked? The refund tests for today.'), has(/dan|devops|\?|could|can (you|some)|please/i, 'asks for something', 'What do you need, and from whom?'), NO_BLAME],
  model: 'TEST has been down since 09:15 (503 on every page). This blocks the refund tests we need today. @Dan, could you restart it? Until then I will prepare the test data.' },
{ id: 'work-msg-delay', title: 'Message: you will not finish', min: 4, max: 70, to: 'Maria, Product Owner',
  scene: 'It is Thursday, 15:00. The release is tomorrow at 12:00. Payments are tested and fine. Exports need 3 more hours, and you only have 1 today. A colleague, Radu, could help tomorrow morning.',
  rules: [has(/export/i, 'names what is open', 'Which part is not finished? Exports.'), has(/payment/i, 'names what is done', 'Also say what is finished: payments.'), has(/(3|three|2|two)\s*(more\s*)?(h|hour)/i, 'gives a number', 'How much time is missing? Give hours.'), has(/\bor\b|option|either|1\)|a\)|alternativ/i, 'offers options', 'Offer at least two options.'), has(/radu|without export|later|monday|move|postpone|switch/i, 'options are concrete', 'For example: Radu helps tomorrow, or release without exports.'), NO_BLAME],
  model: 'Hi Maria, payments are tested and fine. Exports need 3 more hours, and I have 1 today. Options: 1) Radu helps tomorrow at 9 and we release at 12 as planned, or 2) we release without exports and add them on Monday. I would choose 1. What do you prefer?' },
{ id: 'work-msg-unclear', title: 'Message: the story is unclear', min: 4, max: 60, to: 'Maria, Product Owner',
  scene: 'The story says: "Large payments need an extra confirmation." It does not say what "large" is, or what happens when the user cancels. Development starts tomorrow.',
  rules: [has(/large|how much|limit|amount/i, 'asks about "large"', 'Ask what "large" means.'), has(/cancel/i, 'asks about cancelling', 'Ask what happens when the user cancels.'), has(/\?/, 'is a real question', 'Use a question mark. Make it easy to answer.'), has(/tomorrow|today|before/i, 'says until when', 'Until when do you need the answer?'), has(/200|500|suggest|propos|e\.g|for example|would/i, 'makes a proposal', 'Make a proposal, for example "over 200 lei?". That is easier to answer.')],
  model: 'Hi Maria, two questions on "extra confirmation", before development starts tomorrow: 1) From which amount is a payment "large"? I would suggest over 200 lei. 2) If the user cancels, do we go back to the form with the data still filled in?' },
{ id: 'work-msg-pushback', title: 'Message: "works on my machine"', min: 4, max: 70, to: 'Radu, developer',
  scene: 'Radu closed your bug NIB-203 with "works for me". You tried again on TEST, build 4.12.0: it fails 5 of 5. It works on 4.11. The difference: your card is a gift card, and Radu used a meal card.',
  rules: [has(/nib-?203/i, 'names the ticket', 'Mention NIB-203.'), has(/gift/i, 'explains the difference', 'What is different? The gift card.'), has(/5\s*(\/|of|out of)\s*5|every|always/i, 'gives the facts', 'How often does it fail? 5 of 5.'), has(/4\.12/, 'names the build', 'On which build? 4.12.0.'), has(/\?|could|can you|together|call|look/i, 'suggests a next step', 'What should happen next? For example a short call.'), NO_BLAME],
  model: 'Hi Radu, I looked at NIB-203 again. It fails 5/5 on TEST 4.12.0, but only with a gift card. With a meal card it works, so that is probably why you did not see it. On 4.11 it was fine. Could you try card 1042? I am happy to show you in a short call.' },
{ id: 'work-msg-daily', title: 'Message: your daily update', min: 3, max: 45, to: '#daily',
  scene: 'Yesterday you finished testing refunds: 14 cases, 1 critical bug (NIB-311, double refund). Today you automate the login tests. You need access to the CI server.',
  rules: [has(/refund/i, 'result of yesterday', 'What did you finish? Refunds.'), has(/nib-?311|critical|double/i, 'the important finding', 'Mention the critical bug.'), has(/login|automat/i, 'plan for today', 'What do you do today?'), has(/access|ci\b|need|block/i, 'what you need', 'What do you need? Access to CI.')],
  model: 'Refunds are tested: 14 cases, 1 critical bug (NIB-311, double refund). Today I automate the login tests. I need access to the CI server. Who can help?' },
];
messages.forEach((m) => { m.kind = 'message'; });

// Decisions: [text, quality 0 | 1 | 2, consequence]. 2 is the answer that moves the story on.
const decisions = [
{ id: 'work-day-one', title: 'Your first day', min: 5, steps: [
  { say: '09:00. You get a laptop and a link to a board with 340 test cases. Your lead is in meetings until 11.', options: [['Start with test case 1', 0, 'By 11 you have done nine cases and understood none.'], ['Use the app like a customer, and write down questions', 2, 'At 11 you have a picture of the product and six good questions.'], ['Wait until 11', 0, 'Two quiet hours. Nobody minds, but nobody remembers you either.']] },
  { say: '11:00. The lead explains everything in 20 minutes with twelve abbreviations. You understood half of it.', options: [['Nod and smile', 0, 'On Wednesday you find out that UAT was the important part.'], ['"Let me repeat it, please correct me": then three sentences in your own words', 2, 'She corrects one thing and adds two more. You have understood it now, and she knows it.'], ['Ask for a document with everything', 1, 'There is one, from 2021. Better than nothing.']] },
  { say: '15:00. You find something strange: the total is wrong after you change the language. Is it a bug or a feature?', options: [['Create a critical bug immediately', 1, 'It is a known problem, NIB-150. Now there are two tickets.'], ['Search in Jira, then ask the team in one short message', 2, '"Known, NIB-150, fixed in the next build." You have learned where to look, and it took three minutes.'], ['Say nothing, you are new', 0, 'New eyes see the most. In a month you will no longer notice it.']] },
] },
{ id: 'work-friday', title: 'Friday, 16:30', min: 5, steps: [
  { say: 'The release is at 17:00. You find a bug: refunds are sometimes booked twice.', options: [['Stay silent until Monday', 0, 'On Saturday 40 customers get double refunds.'], ['Write "RELEASE BLOCKED!!!" to everybody', 1, 'You have attention. And now twelve people ask what is going on.'], ['Tell the Product Owner and the developer now: what, how often, how bad', 2, '"Refunds are booked twice in 2 of 10 tries. It costs money." At 16:35 you are in a call with both.']] },
  { say: '"How sure are you? We promised the client this release."', options: [['"I am the tester, trust me"', 0, 'Trust is good. A video would be better.'], ['Show the video, the log and the two rows in the database', 2, 'Silence. Then: "OK. What can we do?"'], ['"Maybe it is only on test"', 1, 'Honest, but now everybody hopes. Check first, then speak.']] },
  { say: '"What do you suggest?"', options: [['"You must not release"', 1, 'You may be right. But that decision is not yours.'], ['"Option 1: release with refunds switched off. Option 2: fix now and release on Monday. I would take 1."', 2, 'They switch refunds off. The release goes out at 17:20, and nobody loses money.'], ['"No idea"', 0, 'You know the problem best at this moment. Help them.']] },
] },
{ id: 'work-triage', title: 'Bug triage', min: 5, steps: [
  { say: 'The company name is spelled "Nibl" in large letters on the home page. Severity and priority?', options: [['High severity, high priority', 1, 'Nothing is broken. But yes, it is urgent.'], ['Low severity, high priority', 2, 'Exactly: harmless for the system, embarrassing for the company.'], ['Low, low', 0, 'The CEO sees it before you do.']] },
  { say: 'The yearly export for the archive crashes. It is used once a year, in December. Now it is January.', options: [['High severity, low priority', 2, 'A bad crash, with eleven months to fix it.'], ['High, high', 1, 'Severe, yes. But today other things matter more.'], ['Low severity, low priority', 0, 'A crash is never low severity. It is only not urgent.']] },
  { say: 'A payment of exactly 200 lei is refused. The specification says "up to 200 lei".', options: [['"Up to" is unclear, ignore it', 0, 'A customer with a 200 lei bill will not ignore it.'], ['Report it, with the sentence from the specification', 2, 'Boundary, requirement, actual result. Nobody can argue with that.'], ['Ask the developer to change it quickly, without a ticket', 1, 'It gets fixed, but nobody retests it, and it comes back in March.']] },
] },
{ id: 'work-legacy', title: 'Old bug or new bug?', min: 4, steps: [
  { say: 'You test version 5.0 and the filter does not work. The developer says: "That was always like that."', options: [['Accept it and close the ticket', 0, 'Perhaps he is right. Perhaps not. You do not know.'], ['Check the same steps on 4.9', 2, 'On 4.9 the filter works. So it is a **regression**: 5.0 broke it.'], ['Discuss it for half an hour', 1, 'Two opinions. One test would be quicker.']] },
  { say: 'A second bug: the date is wrong on 5.0 and also on 4.9.', options: [['It is a regression', 0, 'A regression worked before. This one did not.'], ['It is an existing bug: report it, and note that 4.9 has it too', 2, 'Now the team can decide: fix it now, or plan it. It does not block 5.0 automatically.'], ['Old bugs do not count', 0, 'For the customer, a bug has no birthday.']] },
] },
{ id: 'work-automation', title: '"Can you automate everything?"', min: 5, steps: [
  { say: 'The manager asks: "Can we automate all 340 tests by March?"', options: [['"Yes!"', 0, 'In March you have 90 unstable tests and no friends.'], ['"No."', 1, 'True, but the conversation is over.'], ['"Let us start with the 30 that we run every week and that protect money. I can show the first ten in two weeks."', 2, 'A plan, a number and a date. The manager likes it.']] },
  { say: 'Which test do you automate first?', options: [['The new page that changes every day', 0, 'You rewrite the test every day too.'], ['Login and payment: stable, important, run on every build', 2, 'Often used, rarely changed, expensive if broken. Perfect.'], ['The most complicated one', 1, 'A brave start. Get a few easy wins first.']] },
  { say: 'After a month, 3 of 40 tests are flaky. The team starts to ignore the red builds.', options: [['Add a retry to everything', 1, 'The builds are green. The race conditions are still there.'], ['Take the 3 out of the main run, with tickets, and fix the causes', 2, 'Red means red again. The team trusts the builds.'], ['Delete all UI tests', 0, 'No flaky tests any more. No tests either.']] },
] },
];
decisions.forEach((m) => { m.kind = 'decision'; });

export default {
  id: 'work', name: 'A day at work', short: 'Work', icon: '💼', href: '#/work',
  tagline: 'Bug reports, short messages, hard decisions. The part no test framework teaches you.',
  chapters: [
    { name: 'Bug reports', about: 'Reports that get fixed the first time', missions: reports },
    { name: 'Short messages', about: 'Facts, impact, options, a question', missions: messages },
    { name: 'Decisions', about: 'Situations you will really meet', missions: decisions },
  ],
};
