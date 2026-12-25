import { test, expect } from '@playwright/test';

// The full browser, like users have it: see course.spec.js.
test.use({ channel: 'chromium', viewport: { width: 1280, height: 720 } });
test.beforeEach(async ({ page }) => { page.on('pageerror', (e) => { throw e; }); });

const type = (page, code) => page.locator('.cm-content').fill(code);
const run = async (page) => { await page.locator('#ws-run').click(); };
const step = (page, name) => page.getByRole('navigation', { name: 'Steps of this mission' }).getByRole('button', { name }).click();
const terminal = (page) => page.getByTestId('terminal');
const command = async (page, text) => { const line = page.locator('#ws-line'); await line.fill(text); await line.press('Enter'); };
const main = (...lines) => `void main() {\n${lines.map((l) => `    ${l}`).join('\n')}\n}`;

// Every guess and quick question shows the real output, every solution passes, every start fails.
for (let i = 1; i <= 8; i++) {
  test(`self-test: programming from zero, module ${i}`, async ({ page }) => {
    test.setTimeout(420_000);
    await page.goto('/#/verify');
    await page.getByRole('button', { name: `Test code ${i}` }).click();
    await expect(page.getByTestId('verify')).toHaveText(/checked/, { timeout: 400_000 });
    await expect(page.locator('main li')).toHaveCount(0);
    await expect(page.getByTestId('verify')).toHaveText(`${[3, 5, 6, 8].includes(i) ? 7 : 6} checked, 0 problems`);
  });
}

// Every picture of the Play step says what real Java says.
for (let i = 1; i <= 8; i++) {
  test(`self-test: Play screens, module ${i}`, async ({ page }) => {
    test.setTimeout(420_000);
    await page.goto('/#/verify');
    await page.getByRole('button', { name: `Test play ${i}` }).click();
    await expect(page.getByTestId('verify')).toHaveText(/checked, 0 problems/, { timeout: 400_000 });
  });
}

test('a whole mission: guess, see, change, write, keep', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Write your first program' }).click();
  await expect(page.getByRole('heading', { name: 'Say something' })).toBeVisible();
  await page.getByRole('button', { name: 'Skip to the code' }).click();
  await expect(page.locator('#ws-run')).toBeDisabled();
  await page.getByRole('button', { name: /Good morning\s+4\s+4/ }).click();
  await expect(page.getByTestId('answer')).toHaveAttribute('data-right', 'false');
  await page.getByRole('button', { name: 'Run it and see' }).click();
  await expect(terminal(page)).toContainText('2 + 2\n4', { timeout: 30_000 });
  // A word explains itself, without leaving the page.
  await page.getByRole('button', { name: 'Text', exact: true }).click();
  await expect(page.getByRole('tooltip')).toContainText('between double quotes');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toHaveCount(0);
  await page.getByRole('button', { name: 'Got it, let me change it' }).click();
  await type(page, main('IO.println("Bean & Byte");', 'IO.println("Open: 8");', 'IO.println("Closed 18");'));
  await run(page);
  await expect(page.getByTestId('result')).toContainText('Line 3 should be Closed: 18, but it is Closed 18.');
  await page.getByRole('tab', { name: 'Checks 0/1' }).click();
  await expect(page.locator('.ws-compare .off')).toHaveCount(2);
  await type(page, main('IO.println("Bean & Byte");', 'IO.println("Open: 8");', 'IO.println("Closed: 18");'));
  await run(page);
  await page.getByRole('button', { name: 'Now write your own' }).click();
  await type(page, main('IO.println("Coffee: 9");', 'IO.println("Cake: 14");', 'IO.println("Total:");', 'IO.println(9 + 14);'));
  await run(page);
  await expect(page.getByTestId('win')).toContainText('sequential execution');
  await page.getByRole('link', { name: 'Next: A box with a name' }).click();
  await expect(page.getByRole('heading', { name: 'A box with a name' })).toBeVisible();
});

test('everything fits on a laptop screen without scrolling the page', async ({ page }) => {
  for (const id of ['code-print', 'code-word-count', 'code-project-log']) {
    await page.goto(`/#/code/${id}`);
    if (id !== 'code-project-log') await step(page, 'Guess');
    await expect(page.locator('.cm-content')).toBeVisible();
    expect(await page.evaluate(() => [document.documentElement.scrollHeight <= innerHeight, document.documentElement.scrollWidth <= innerWidth])).toEqual([true, true]);
    await expect(page.locator('#ws-run')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('#ws-line')).toBeInViewport();
  }
});

test('the terminal: a program asks, javac and java work like on a computer', async ({ page }) => {
  await page.goto('/#/code/code-input');
  await step(page, 'See');
  await command(page, 'java Main');
  await expect(terminal(page)).toContainText('Compile it first: javac Main.java');
  await command(page, 'javac Main.java');
  await expect(terminal(page)).toContainText('No message means that it worked', { timeout: 30_000 });
  await command(page, 'ls');
  await expect(terminal(page)).toContainText('Main.class  Main.java');
  await command(page, 'java Main');
  const line = page.getByLabel('The program waits for your answer');
  await line.fill('Mia');
  await line.press('Enter');
  await expect(terminal(page)).toContainText('Age?');
  await expect(line).toBeFocused();
  await line.fill('40');
  await line.press('Enter');
  await expect(terminal(page)).toContainText('Name? Mia\nAge? 40\nMia will be 401');
  await type(page, main('IO.println("new")'));
  await command(page, 'java Main.java');
  await expect(terminal(page)).toContainText("Main.java:2: error: ';' expected");
  await command(page, 'cat Main.java | grep new');
  await expect(terminal(page).locator('pre').last()).toHaveText('    IO.println("new")');
});

test('step by step shows the variables, and an endless loop can be watched', async ({ page }) => {
  await page.goto('/#/code/code-while');
  await step(page, 'See');
  await page.getByRole('button', { name: 'Watch it step by step' }).click();
  const steps = page.getByTestId('steps');
  await expect(steps).toContainText('Go into main()', { timeout: 30_000 });
  await page.getByRole('button', { name: 'Next ▶' }).click();
  await expect(steps).toContainText('n is now 3');
  await expect(page.locator('.cm-now')).toContainText('int n = 3;');
  await page.getByRole('button', { name: 'Next ▶' }).click();
  await expect(steps).toContainText('Is n > 0 true? Yes.');
  await step(page, 'Change');
  await run(page);
  await expect(page.getByTestId('result')).toContainText('This program never ends', { timeout: 40_000 });
  await page.getByRole('tab', { name: 'Step by step' }).click();
  await expect(steps).toBeVisible({ timeout: 30_000 });
  await page.getByLabel('Step', { exact: true }).fill('400');
  await expect(steps).toContainText('more than 400 steps');
});

test('the healer: the same slip twice, one level down, back to the code, and a question the next day', async ({ page }) => {
  await page.clock.install({ time: new Date('2027-01-10T10:00:00') });
  await page.goto('/#/code/code-text-equal');
  await step(page, 'Write');
  const wrong = (word) => main('String answer = IO.readln("Milk? ");', `if (answer == "${word}") IO.println("With milk");`, 'else IO.println("Black");');
  await type(page, wrong('yes'));
  await run(page);
  await expect(page.getByTestId('result')).toHaveAttribute('data-pass', 'false', { timeout: 30_000 });
  await expect(page.getByTestId('offer')).toHaveCount(0);
  await type(page, wrong('YES'));
  await run(page);
  await expect(page.getByTestId('offer')).toContainText('Comparing text', { timeout: 30_000 });
  await page.getByRole('button', { name: /Quick fix/ }).click();
  const fix = page.getByTestId('quick-fix');
  await fix.getByRole('button', { name: /true\s+true/ }).click();
  await fix.getByRole('button', { name: /First look at/ }).click();
  await expect(fix.getByRole('heading')).not.toContainText('Comparing text');
  await fix.getByRole('button', { name: 'Back to my code' }).click();
  await expect(page.locator('.cm-content')).toContainText('answer == "YES"');
  // It comes back tomorrow, as one question.
  await page.goto('/#/home');
  await expect(page.getByText('Daily check')).toHaveCount(0);
  await page.clock.setFixedTime(new Date('2027-01-11T10:00:00'));
  await page.reload();
  await page.locator('.due').getByRole('link', { name: 'Start' }).click();
  await expect(page.getByRole('heading', { name: 'Comparing text' })).toBeVisible();
  await page.locator('.opt').first().click();
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.getByTestId('checkup-done')).toContainText('That is all for today.');
});

test('help comes in steps: hint, mixed lines, solution', async ({ page }) => {
  await page.goto('/#/code/code-variables');
  await step(page, 'Write');
  await expect(page.getByRole('button', { name: 'Show a solution' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Give me a hint' }).click();
  await page.getByRole('button', { name: 'Give me the lines, mixed up' }).click();
  for (const l of ['int steps = 4200;', 'int goal = 10000;', 'int left = goal - steps;', 'IO.println("Steps left:");', 'IO.println(left);']) await page.locator('.pool').getByRole('button', { name: l, exact: true }).click();
  await page.getByRole('button', { name: 'Put it in the editor and run' }).click();
  await expect(page.getByTestId('win')).toBeVisible({ timeout: 30_000 });
});

test('a project keeps your own code from step to step and shows the page', async ({ page }) => {
  await page.goto('/#/code/code-project-menu');
  const code = `${main('IO.println("<h1>Mine</h1>");', 'IO.println(html(new Dish("Tea", 7, false)));')}\nrecord Dish(String name, int price, boolean vegan) { }\nString html(Dish d) { return "<li>" + d.name() + ": " + d.price() + " lei</li>"; }`;
  await type(page, code);
  await page.getByRole('tab', { name: 'Page' }).click();
  await run(page);
  await expect(page.frameLocator('iframe[title="Your web page"]').getByRole('heading', { name: 'Mine' })).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Next: The vegan label' }).click();
  await expect(page.locator('.cm-content')).toContainText('<h1>Mine</h1>');
});

test('I know this already: the checkpoint closes the whole module', async ({ page }) => {
  await page.goto('/#/code');
  await page.getByRole('link', { name: 'I know this already: test me' }).first().click();
  await expect(page.getByRole('heading', { name: 'Checkpoint: the till' })).toBeVisible();
  await type(page, main('int paid = 50;', 'int price = Integer.parseInt(IO.readln("Price? "));', 'int cups = Integer.parseInt(IO.readln("Cups? "));', 'IO.println("Total: " + price * cups);', 'IO.println("Change: " + (paid - price * cups));'));
  await run(page);
  await expect(page.getByTestId('win')).toContainText('“Your first program” is complete', { timeout: 30_000 });
  await page.getByRole('link', { name: 'Next: Yes or no questions' }).click();
  await page.goto('/#/code');
  await expect(page.locator('.chapters .complete')).toHaveCount(1);
});

test('on a phone there is one panel at a time, and nothing is cut off', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('/#/code/code-print');
  await step(page, 'Guess');
  await expect(page.locator('.only-small')).toContainText('Good morning');
  await page.locator('.opt').first().click();
  await page.getByRole('button', { name: 'Run it and see' }).click();
  await expect(terminal(page)).toContainText('Good morning', { timeout: 30_000 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.getByRole('tab', { name: 'Guide' }).click();
  await page.getByRole('button', { name: 'Got it, let me change it' }).click();
  await page.getByRole('tab', { name: 'Code' }).click();
  await expect(page.locator('#ws-run')).toBeInViewport({ ratio: 1 });
});

test('terms and privacy are one click away', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Privacy and cookies' }).click();
  await expect(page.getByRole('heading', { name: 'Privacy and cookies' })).toBeVisible();
  await expect(page.getByText('Your code is not part of it.')).toBeVisible();
  await page.getByRole('link', { name: 'Terms', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Terms of use' })).toBeVisible();
});
