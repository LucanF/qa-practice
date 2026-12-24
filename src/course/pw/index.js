const T = String.raw;
const HEAD = `import { test, expect } from '@playwright/test';\n`;
const LOGIN = `
test.beforeEach(async ({ page }) => {
  await page.goto('/nibbl/index.html');
  await page.getByLabel('Email').fill('ana@nibbl.test');
  await page.getByLabel('PIN').fill('1234');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Hi, Ana' })).toBeVisible();
});
`;

const basics = [
{ id: 'pw-first', title: 'Log in', min: 5, bugs: [['wrong-name', 'The page greets "undefined"']],
  idea: T`You already know Playwright. Here you sharpen it: your test runs against the **correct** app and against copies with a **planted bug**. A good test is green on the first and red on the others.

Use locators the way a person sees the page: ${'`getByRole`'}, ${'`getByLabel`'}, ${'`getByText`'}. They survive a redesign, and they fail when the page is not accessible.`,
  task: T`The practice app is below the editor. Log in as ${'`ana@nibbl.test`'} with PIN ${'`1234`'} and check the heading ${'`Hi, Ana`'}.`,
  starter: HEAD + T`
test('Ana can log in', async ({ page }) => {
  await page.goto('/nibbl/index.html');
  await page.getByLabel('Email').fill('ana@nibbl.test');
  // PIN, button, and the check
});`,
  solution: HEAD + T`
test('Ana can log in', async ({ page }) => {
  await page.goto('/nibbl/index.html');
  await page.getByLabel('Email').fill('ana@nibbl.test');
  await page.getByLabel('PIN').fill('1234');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Hi, Ana' })).toBeVisible();
});`,
  hints: ["page.getByRole('button', { name: 'Log in' }).click()", "await expect(page.getByRole('heading', { name: 'Hi, Ana' })).toBeVisible();"],
  why: 'Checking only the URL would pass with "Hi, undefined". Check what the user reads.' },

{ id: 'pw-negative', title: 'The wrong PIN', min: 5, bugs: [['any-pin', 'Every PIN is accepted'], ['vague-error', 'The error says "Something went wrong"']],
  idea: T`A negative test has two halves: the user **sees a clear message**, and the user **does not get in**. Many tests forget the second half.

Error messages usually have ${'`role="alert"`'}, so ${'`page.getByRole("alert")`'} finds them. ${'`toHaveText`'} compares the whole text, ${'`toContainText`'} a part of it.`,
  task: T`Try to log in with the PIN ${'`9999`'}. The page must show ${'`Wrong email or PIN`'}, and the login form must still be there.`,
  starter: HEAD + T`
test('a wrong PIN is refused', async ({ page }) => {
  await page.goto('/nibbl/index.html');

});`,
  solution: HEAD + T`
test('a wrong PIN is refused', async ({ page }) => {
  await page.goto('/nibbl/index.html');
  await page.getByLabel('Email').fill('ana@nibbl.test');
  await page.getByLabel('PIN').fill('9999');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('alert')).toHaveText('Wrong email or PIN');
  await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible();
});`,
  hints: ["await expect(page.getByRole('alert')).toHaveText('...');"],
  why: 'Notice that the message does not say which of the two was wrong. That is on purpose: it does not help an attacker find valid emails.' },

{ id: 'pw-await', title: 'Bug hunt: the missing await', min: 4, bug: true, bugs: [['wrong-balance', 'The balance is ten times too high']],
  idea: T`Almost everything in Playwright returns a Promise. Without ${'`await`'}, the test runs on without waiting. It can finish **green** before the check has even run.

The TypeScript lint rule ${'`no-floating-promises`'} finds this for you. Ask if your project has it switched on.`,
  task: T`A colleague is proud of this test: always green. But it never catches the wrong balance. Find what is missing (more than one).`,
  starter: HEAD + LOGIN + T`
test('shows the balance', async ({ page }) => {
  expect(page.getByTestId('balance')).toHaveText('240 lei');
  page.getByRole('link', { name: 'Places' }).click();
});`,
  solution: HEAD + LOGIN + T`
test('shows the balance', async ({ page }) => {
  await expect(page.getByTestId('balance')).toHaveText('240 lei');
  await page.getByRole('link', { name: 'Places' }).click();
});`,
  hints: ['Look at each line that starts with page or expect.'],
  why: 'This is the most dangerous type of test: it gives confidence and checks nothing.' },

{ id: 'pw-autowait', title: 'Bug hunt: the sleepy test', min: 5, bug: true, bugs: [['wrong-balance', 'The balance is ten times too high']],
  idea: T`The balance arrives a moment after the page. Two kinds of checks:

- ${'`expect(await locator.textContent()).toBe("...")`'} reads **once**. Too early means red
- ${'`await expect(locator).toHaveText("...")`'} **tries again** until it matches or times out

The second is a web-first assertion. With it you almost never need ${'`waitForTimeout`'}.`,
  task: T`This test sleeps, reads once and still fails. Rewrite the check without ${'`waitForTimeout`'}.`,
  starter: HEAD + LOGIN + T`
test('shows the balance', async ({ page }) => {
  await page.waitForTimeout(100);
  const text = await page.getByTestId('balance').textContent();
  expect(text).toBe('240 lei');
});`,
  solution: HEAD + LOGIN + T`
test('shows the balance', async ({ page }) => {
  await expect(page.getByTestId('balance')).toHaveText('240 lei');
});`,
  mustNot: [{ re: /waitForTimeout/, msg: 'Remove waitForTimeout. Let the assertion wait.' }],
  hints: ['One line is enough.'],
  why: 'A suite with 200 tests that each sleep 3 seconds wastes ten minutes per run. Every run, every day, for the whole team.' },

{ id: 'pw-rows', title: 'Find the right row', min: 6, bugs: [['filter-ignored', 'The Gift filter still shows lunches'], ['sum-all', 'The total ignores the filter']],
  idea: T`Lists and tables have many similar elements. First find the **row**, then look inside it:

${'```'}
const row = page.getByRole('row').filter({ hasText: 'Taco Loco' });
await expect(row).toContainText('42 lei');
await row.getByRole('button', { name: 'Delete' }).click();
${'```'}
A locator that matches several elements fails with "strict mode violation". That protects you from clicking the wrong one. The header of a table is also a row.`,
  task: T`On the card page, set the filter **Type** to ${'`Gift`'}. Exactly one payment remains (Gift Corner, 120 lei), and the text below says ${'`Total: 120 lei`'}.`,
  starter: HEAD + LOGIN + T`
test('filters payments by type', async ({ page }) => {
  await page.getByLabel('Type').selectOption('Gift');

});`,
  solution: HEAD + LOGIN + T`
test('filters payments by type', async ({ page }) => {
  await page.getByLabel('Type').selectOption('Gift');
  await expect(page.getByRole('row')).toHaveCount(2); // header + 1
  await expect(page.getByRole('row').filter({ hasText: 'Gift Corner' })).toContainText('120 lei');
  await expect(page.getByText('Total: 120 lei')).toBeVisible();
});`,
  hints: ['toHaveCount(2): the header row plus one payment.', "page.getByText('Total: 120 lei')"],
  why: 'Checking only that Gift Corner is visible passes even when the filter does nothing. Also check that the others are gone.' },

{ id: 'pw-form', title: 'When is the button enabled?', min: 6, bugs: [['always-enabled', 'The button is always enabled'], ['no-food-check', 'The food checkbox is not required']],
  idea: T`Forms have rules, and the state of the button shows them. Useful checks:

- ${'`toBeDisabled()`'} / ${'`toBeEnabled()`'}
- ${'`toBeChecked()`'}, ${'`toHaveValue("...")`'}

Change **one thing at a time** and check after each step. Then you know which rule is broken.`,
  task: T`Open **Pay**. ${'`Pay now`'} is disabled until the place, the amount **and** the checkbox "This is a food purchase" are all filled in.`,
  starter: HEAD + LOGIN + T`
test('Pay now needs all three fields', async ({ page }) => {
  await page.getByRole('link', { name: 'Pay' }).click();
  const payNow = page.getByRole('button', { name: 'Pay now' });

});`,
  solution: HEAD + LOGIN + T`
test('Pay now needs all three fields', async ({ page }) => {
  await page.getByRole('link', { name: 'Pay' }).click();
  const payNow = page.getByRole('button', { name: 'Pay now' });
  await expect(payNow).toBeDisabled();
  await page.getByLabel('Place').selectOption('Taco Loco');
  await page.getByLabel('Amount in lei').fill('30');
  await expect(payNow).toBeDisabled();
  await page.getByLabel('This is a food purchase').check();
  await expect(payNow).toBeEnabled();
});`,
  hints: ['Check the button at the start, before the checkbox, and after it.', "page.getByLabel('This is a food purchase').check()"],
  why: 'You can store a locator in a constant. It is only a description; Playwright looks for the element again each time you use it.' },
];

const network = [
{ id: 'pw-mock', title: 'Fake the backend', min: 6, bugs: [['closed-hidden', 'Closed places look open']],
  idea: T`Test data on a shared server changes. With ${'`page.route`'} you answer the request yourself:

${'```'}
await page.route('**/api/places.json', route =>
  route.fulfill({ json: [{ id: 1, name: 'Test Cafe', city: 'Cluj', open: true }] }));
${'```'}
Set the route **before** the page sends the request.`,
  task: T`Answer ${'`**/api/places.json`'} with one single place: ${'`Night Bar`'}, city ${'`Arad`'}, ${'`open: false`'}. Open **Places** and check that exactly one item is shown, with the text ${'`Closed`'}.`,
  starter: HEAD + LOGIN + T`
test('shows a closed place', async ({ page }) => {
  // 1. route  2. open Places  3. check
});`,
  solution: HEAD + LOGIN + T`
test('shows a closed place', async ({ page }) => {
  await page.route('**/api/places.json', (route) =>
    route.fulfill({ json: [{ id: 9, name: 'Night Bar', city: 'Arad', open: false }] }));
  await page.getByRole('link', { name: 'Places' }).click();
  await expect(page.getByRole('listitem')).toHaveCount(1);
  await expect(page.getByRole('listitem')).toContainText('Night Bar');
  await expect(page.getByRole('listitem')).toContainText('Closed');
});`,
  must: [{ re: /\.route\(/, msg: 'Use page.route to answer the request.' }],
  hints: ["page.getByRole('listitem') finds the entries of the list."],
  why: 'Mocks are fast and stable, but they do not prove that the real backend works. Keep a few end-to-end tests without mocks.' },

{ id: 'pw-error', title: 'When the server fails', min: 7, bugs: [['silent-error', 'The page stays on "Loading…" for ever'], ['dead-retry', '"Try again" does nothing']],
  idea: T`You cannot ask the real server to crash for your test. A mock can:

${'```'}
await route.fulfill({ status: 500 });
await route.abort(); // no connection at all
${'```'}
To fail once and then work, use a counter, or remove the mock with ${'`page.unroute(pattern)`'}.`,
  task: T`Make ${'`**/api/places.json`'} answer **500**. The page must show the alert ${'`Could not load places`'}. Then repair the server and click ${'`Try again`'}: ${'`Bistro Verde`'} must appear.`,
  starter: HEAD + LOGIN + T`
test('recovers after a server error', async ({ page }) => {
  await page.route('**/api/places.json', (route) => route.fulfill({ status: 500 }));

});`,
  solution: HEAD + LOGIN + T`
test('recovers after a server error', async ({ page }) => {
  await page.route('**/api/places.json', (route) => route.fulfill({ status: 500 }));
  await page.getByRole('link', { name: 'Places' }).click();
  await expect(page.getByRole('alert')).toHaveText('Could not load places');

  await page.unroute('**/api/places.json');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('Bistro Verde')).toBeVisible();
});`,
  hints: ["await page.unroute('**/api/places.json'); gives you the real answer again.", 'Then click Try again and check for a place.'],
  why: 'Error states are rarely tested by hand because they are hard to create. With one line of mock you can test them on every build.' },

{ id: 'pw-search', title: 'Search and empty results', min: 6, bugs: [['case-search', 'Search depends on capital letters'], ['blank-empty', 'No results shows a blank page'], ['wrong-favourite', 'Favourite marks the wrong place']],
  idea: T`Three classic ideas for every search field: **other capital letters**, **no result**, and **an action on a result**.

A toggle button has ${'`aria-pressed`'}. Check it with ${'`toHaveAttribute("aria-pressed", "true")`'}.`,
  task: T`On **Places**, write tests for:
1. searching ${'`taco`'} finds only ${'`Taco Loco`'}
2. searching ${'`pizza`'} shows ${'`No places found`'}
3. **Favourite** on ${'`Zama`'} marks Zama`,
  starter: HEAD + LOGIN + T`
test.describe('places', () => {
  test.beforeEach(async ({ page }) => {
    await page.getByRole('link', { name: 'Places' }).click();
  });

  test('search ignores capital letters', async ({ page }) => {

  });
});`,
  solution: HEAD + LOGIN + T`
test.describe('places', () => {
  test.beforeEach(async ({ page }) => {
    await page.getByRole('link', { name: 'Places' }).click();
  });

  test('search ignores capital letters', async ({ page }) => {
    await page.getByLabel('Search').fill('taco');
    await expect(page.getByRole('listitem')).toHaveCount(1);
    await expect(page.getByRole('listitem')).toContainText('Taco Loco');
  });

  test('no result has a message', async ({ page }) => {
    await page.getByLabel('Search').fill('pizza');
    await expect(page.getByText('No places found')).toBeVisible();
  });

  test('favourite marks the right place', async ({ page }) => {
    const zama = page.getByRole('listitem').filter({ hasText: 'Zama' });
    await zama.getByRole('button', { name: 'Favourite' }).click();
    await expect(zama.getByRole('button', { name: 'Favourite' })).toHaveAttribute('aria-pressed', 'true');
  });
});`,
  hints: ['For the favourite, find the list item of Zama first and click the button inside it.'],
  why: 'Why Zama and not the first place? With the first one, the wrong-favourite bug stays invisible. Choose data that can tell right from wrong.' },

{ id: 'pw-api', title: 'API tests with request', min: 6, bugs: [],
  idea: T`Playwright also tests APIs, without a browser page. Use the ${'`request`'} fixture:

${'```'}
test('...', async ({ request }) => {
  const res = await request.post('/api/v1/auth/login', {
    data: { email: 'alice@example.com', password: 'Passw0rd!' },
  });
  expect(res.status()).toBe(200);
  const body = await res.json();
});
${'```'}
A common trick: create the data through the API, then check it in the UI. Much faster than clicking.`,
  task: T`Test the ShopLite API (it is the one from the API Lab):
1. log in as Alice and read ${'`token`'} from the answer
2. ${'`GET /api/v1/users/me`'} with the header ${'`Authorization: Bearer <token>`'} gives 200 and the name ${'`Alice`'}
3. the same request **without** the header gives 401`,
  starter: HEAD + T`
test('the profile needs a login', async ({ request }) => {
  const login = await request.post('/api/v1/auth/login', {
    data: { email: 'alice@example.com', password: 'Passw0rd!' },
  });
  const { token } = await login.json();

  throw new Error('now use the token');
});`,
  solution: HEAD + T`
test('the profile needs a login', async ({ request }) => {
  const login = await request.post('/api/v1/auth/login', {
    data: { email: 'alice@example.com', password: 'Passw0rd!' },
  });
  expect(login.status()).toBe(200);
  const { token } = await login.json();

  const me = await request.get('/api/v1/users/me', {
    headers: { Authorization: ${'`Bearer ${token}`'} },
  });
  expect(me.status()).toBe(200);
  expect((await me.json()).name).toContain('Alice');

  const anonymous = await request.get('/api/v1/users/me');
  expect(anonymous.status()).toBe(401);
});`,
  must: [{ re: /\/users\/me/, msg: 'Call /api/v1/users/me.' }, { re: /401/, msg: 'Also check the answer without a token (401).' }],
  hints: ['The options go in the second argument: { headers: { ... } }', 'expect((await me.json()).name).toContain("Alice")'],
  why: 'You have now tested an API in Java (REST Assured) and in TypeScript. The idea is the same; only the words change.' },
];

const structure = [
{ id: 'pw-types', title: 'Typed test data', min: 6, bugs: [['negative-pay', 'Negative amounts are accepted'], ['limit-off', 'The daily limit is not checked']],
  idea: T`TypeScript helps most with test data. Describe the shape once, and the editor warns you about every mistake:

${'```'}
type Case = { amount: string; message: string };

const cases: Case[] = [
  { amount: '0', message: 'Enter an amount above 0' },
];

for (const c of cases) {
  test(${'`refuses ${c.amount}`'}, async ({ page }) => { ... });
}
${'```'}
This is the Playwright version of ${'`@ParameterizedTest`'}.`,
  task: T`On the **Pay** page, test the refused amounts from one typed list:
- ${'`0`'} and ${'`-5`'}: ${'`Enter an amount above 0`'}
- ${'`201`'}: ${'`The daily limit is 200 lei`'}

Fill in the place and the checkbox, or the button stays disabled.`,
  starter: HEAD + LOGIN + T`
type Refused = { amount: string; message: string };

const refused: Refused[] = [
  { amount: '0', message: 'Enter an amount above 0' },
];

for (const { amount, message } of refused) {
  test(${'`refuses ${amount} lei`'}, async ({ page }) => {
    await page.getByRole('link', { name: 'Pay' }).click();
    await page.getByLabel('Place').selectOption('Bistro Verde');
    await page.getByLabel('Amount in lei').fill(amount);

  });
}`,
  solution: HEAD + LOGIN + T`
type Refused = { amount: string; message: string };

const refused: Refused[] = [
  { amount: '0', message: 'Enter an amount above 0' },
  { amount: '-5', message: 'Enter an amount above 0' },
  { amount: '201', message: 'The daily limit is 200 lei' },
];

for (const { amount, message } of refused) {
  test(${'`refuses ${amount} lei`'}, async ({ page }) => {
    await page.getByRole('link', { name: 'Pay' }).click();
    await page.getByLabel('Place').selectOption('Bistro Verde');
    await page.getByLabel('Amount in lei').fill(amount);
    await page.getByLabel('This is a food purchase').check();
    await page.getByRole('button', { name: 'Pay now' }).click();
    await expect(page.getByRole('alert')).toHaveText(message);
  });
}`,
  hints: ['Add the missing rows to the list first.', 'Then: check the box, click Pay now, and compare the alert with message.'],
  why: 'A new rule from the Product Owner is now one new line in the list.' },

{ id: 'pw-pom', title: 'Page Object in TypeScript', min: 8, bugs: [['wrong-receipt', 'The receipt shows a wrong amount'], ['no-history', 'The payment is missing from the list']],
  idea: T`The same pattern as in the Java track. In TypeScript the constructor is short:

${'```'}
class PayPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.getByRole('link', { name: 'Pay' }).click();
  }
}
${'```'}
${'`private readonly page`'} creates the field and fills it in one step.`,
  task: T`Write a class ${'`PayPage`'} with ${'`open()`'} and ${'`pay(place, amount)`'}. In the test: pay 45 lei at Taco Loco, check the status ${'`Paid 45 lei at Taco Loco`'}, then open **My card** and check that the payment is in the table.`,
  starter: T`import { test, expect, type Page } from '@playwright/test';
` + LOGIN + T`
class PayPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.getByRole('link', { name: 'Pay' }).click();
  }

  async pay(place: string, amount: number) {

  }
}

test('a payment appears in the history', async ({ page }) => {
  const payPage = new PayPage(page);
  await payPage.open();
  await payPage.pay('Taco Loco', 45);

});`,
  solution: T`import { test, expect, type Page } from '@playwright/test';
` + LOGIN + T`
class PayPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.getByRole('link', { name: 'Pay' }).click();
  }

  async pay(place: string, amount: number) {
    await this.page.getByLabel('Place').selectOption(place);
    await this.page.getByLabel('Amount in lei').fill(String(amount));
    await this.page.getByLabel('This is a food purchase').check();
    await this.page.getByRole('button', { name: 'Pay now' }).click();
  }
}

test('a payment appears in the history', async ({ page }) => {
  const payPage = new PayPage(page);
  await payPage.open();
  await payPage.pay('Taco Loco', 45);
  await expect(page.getByRole('status')).toHaveText('Paid 45 lei at Taco Loco');

  await page.getByRole('link', { name: 'My card' }).click();
  await expect(page.getByRole('row').filter({ hasText: '45 lei' })).toContainText('Taco Loco');
});`,
  must: [{ re: /class\s+PayPage/, msg: 'Keep the class PayPage.' }],
  hints: ['fill() needs a string: String(amount).', "In the table: getByRole('row').filter({ hasText: '45 lei' })"],
  why: 'Keep the assertions in the test, not in the Page Object. Then the reader sees in one place what is being proven.' },

{ id: 'pw-fixture', title: 'Your own fixture', min: 8, bugs: [['topup-limit', 'Top up accepts 501 lei'], ['wrong-balance', 'The balance is ten times too high']],
  idea: T`Instead of repeating the login in ${'`beforeEach`'}, teach ${'`test`'} a new word. A fixture prepares something, hands it over with ${'`use`'}, and cleans up afterwards:

${'```'}
const test = base.extend<{ loggedIn: Page }>({
  loggedIn: async ({ page }, use) => {
    // log in here
    await use(page);
    // clean up here
  },
});

test('...', async ({ loggedIn }) => { ... });
${'```'}`,
  task: T`Finish the ${'`loggedIn`'} fixture. Then use it in two tests: the balance is ${'`240 lei`'}, and a top up of ${'`501`'} shows ${'`Enter an amount from 10 to 500`'}.`,
  starter: T`import { test as base, expect, type Page } from '@playwright/test';

const test = base.extend<{ loggedIn: Page }>({
  loggedIn: async ({ page }, use) => {
    await page.goto('/nibbl/index.html');
    // log in
    await use(page);
  },
});

test('shows the balance', async ({ loggedIn }) => {
  await expect(loggedIn.getByTestId('balance')).toHaveText('240 lei');
});`,
  solution: T`import { test as base, expect, type Page } from '@playwright/test';

const test = base.extend<{ loggedIn: Page }>({
  loggedIn: async ({ page }, use) => {
    await page.goto('/nibbl/index.html');
    await page.getByLabel('Email').fill('ana@nibbl.test');
    await page.getByLabel('PIN').fill('1234');
    await page.getByRole('button', { name: 'Log in' }).click();
    await use(page);
  },
});

test('shows the balance', async ({ loggedIn }) => {
  await expect(loggedIn.getByTestId('balance')).toHaveText('240 lei');
});

test('refuses a top up over 500', async ({ loggedIn }) => {
  await loggedIn.getByRole('button', { name: 'Top up' }).click();
  await loggedIn.getByLabel('Amount in lei').fill('501');
  await loggedIn.getByRole('button', { name: 'Confirm' }).click();
  await expect(loggedIn.getByRole('alert')).toHaveText('Enter an amount from 10 to 500');
});`,
  must: [{ re: /\.extend/, msg: 'Keep the fixture (base.extend).' }],
  hints: ['The login steps are the same as in the first mission.', "In the dialog: getByLabel('Amount in lei'), then the button Confirm."],
  why: 'Only tests that ask for the fixture pay for the login. In big projects the login state is even saved in a file and reused (storageState).' },

{ id: 'pw-double', title: 'The impatient click', min: 6, bugs: [['double-submit', 'Two quick clicks add the money twice']],
  idea: T`Users double-click. On slow networks they click five times. For money that is a serious risk, so the app must handle the second click.

Playwright has ${'`dblclick()`'}. For the result, check the **final state**, here the balance. Then wait for something that proves the action is over, such as the status message.`,
  task: T`Top up ${'`100`'} lei and **double-click** on Confirm. The balance must be ${'`340 lei`'}, not 440. Wait for the start balance (${'`240 lei`'}) first.

Careful: with the bug, the balance shows 340 for a very short time. Close the race: first wait until the dialog is gone.`,
  starter: HEAD + LOGIN + T`
test('a double click adds the money once', async ({ page }) => {
  await expect(page.getByTestId('balance')).toHaveText('240 lei');
  await page.getByRole('button', { name: 'Top up' }).click();

});`,
  solution: HEAD + LOGIN + T`
test('a double click adds the money once', async ({ page }) => {
  await expect(page.getByTestId('balance')).toHaveText('240 lei');
  await page.getByRole('button', { name: 'Top up' }).click();
  await page.getByLabel('Amount in lei').fill('100');
  await page.getByRole('button', { name: 'Confirm' }).dblclick();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByTestId('balance')).toHaveText('340 lei');
});`,
  hints: ["page.getByRole('button', { name: 'Confirm' }).dblclick()", "await expect(page.getByRole('dialog')).toBeHidden();"],
  why: 'Ask the developers for the idempotency key: the server should recognise the second request and not charge again. A disabled button alone is not enough.' },

{ id: 'pw-final', title: 'Final: test the Pay page', min: 15, bugs: [['always-enabled', 'The button is always enabled'], ['no-food-check', 'The checkbox is not required'], ['negative-pay', 'Negative amounts are accepted'], ['limit-off', 'The daily limit is not checked'], ['wrong-receipt', 'The receipt shows a wrong amount'], ['no-history', 'The payment is missing from the list']],
  idea: T`Everything together: one page, six planted bugs, no list of steps.

A tidy way to work: write the names of your tests first, as empty tests. Then fill them in, one at a time, and run after each. Small steps, quick feedback.`,
  task: T`The rules of the **Pay** page:
- All fields **and** the food checkbox are required
- The amount must be above 0 and at most 200 lei (200 is allowed)
- After a payment, the status says ${'`Paid X lei at PLACE`'}
- The payment appears in the table on **My card**`,
  starter: HEAD + LOGIN + T`
test.describe('Pay page', () => {
  test('needs all fields', async ({ page }) => {

  });
});`,
  solution: HEAD + LOGIN + T`
test.describe('Pay page', () => {
  test.beforeEach(async ({ page }) => {
    await page.getByRole('link', { name: 'Pay' }).click();
  });

  test('needs all fields', async ({ page }) => {
    const payNow = page.getByRole('button', { name: 'Pay now' });
    await expect(payNow).toBeDisabled();
    await page.getByLabel('Place').selectOption('Taco Loco');
    await page.getByLabel('Amount in lei').fill('30');
    await expect(payNow).toBeDisabled();
    await page.getByLabel('This is a food purchase').check();
    await expect(payNow).toBeEnabled();
  });

  for (const [amount, message] of [['-1', 'Enter an amount above 0'], ['201', 'The daily limit is 200 lei']]) {
    test(${'`refuses ${amount}`'}, async ({ page }) => {
      await page.getByLabel('Place').selectOption('Taco Loco');
      await page.getByLabel('Amount in lei').fill(amount);
      await page.getByLabel('This is a food purchase').check();
      await page.getByRole('button', { name: 'Pay now' }).click();
      await expect(page.getByRole('alert')).toHaveText(message);
    });
  }

  test('pays exactly the limit and keeps a record', async ({ page }) => {
    await page.getByLabel('Place').selectOption('Bistro Verde');
    await page.getByLabel('Amount in lei').fill('200');
    await page.getByLabel('This is a food purchase').check();
    await page.getByRole('button', { name: 'Pay now' }).click();
    await expect(page.getByRole('status')).toHaveText('Paid 200 lei at Bistro Verde');
    await page.getByRole('link', { name: 'My card' }).click();
    await expect(page.getByRole('row').filter({ hasText: '200 lei' })).toContainText('Bistro Verde');
  });
});`,
  hints: ['You have already written most of these steps in earlier missions. Reuse them.', 'Boundaries: 0 or -1, 200 and 201.'],
  why: 'Open the folder playwright-lab in the project and run the same tests with the real Playwright on your computer: npm run lab:playwright.' },
];

export default {
  id: 'playwright', name: 'Playwright + TypeScript', short: 'Playwright', icon: '🎭', href: '#/playwright', lang: 'ts',
  tagline: 'You write the tests, the practice app hides the bugs. Everything runs right here.',
  chapters: [
    { name: 'Solid tests', about: 'Locators, waiting, forms', missions: basics },
    { name: 'Network', about: 'Mocks, errors, API', missions: network },
    { name: 'Clean code', about: 'Types, Page Objects, fixtures, the final', missions: structure },
  ],
};
for (const c of basics.concat(network, structure)) c.kind = 'playwright';
