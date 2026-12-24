import { test, expect } from '@playwright/test';

// The full browser, like users have it. The smaller headless shell crashes on Linux when a WebAssembly program hits a null.
test.use({ channel: 'chromium' });

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

const write = async (page, code) => { await page.locator('.cm-content').fill(code); };

// Every sample solution must pass and every starter must fail, in a real browser.
for (const [id, count] of [['java', 60], ['playwright', 15], ['sql', 13], ['ctf', 20]]) {
  test(`self-test: ${id}`, async ({ page }) => {
    test.setTimeout(420_000);
    await page.goto('/#/verify');
    await page.getByRole('button', { name: `Test ${id}` }).click();
    await expect(page.getByTestId('verify')).toHaveText(/checked/, { timeout: 400_000 });
    await expect(page.locator('main li')).toHaveCount(0);
    await expect(page.getByTestId('verify')).toHaveText(`${count} checked, 0 problems`);
  });
}

test('home leads to the first lesson, and a finished lesson moves the next step on', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Start', exact: true }).click();
  await expect(page.getByRole('heading', { name: /What a bug really is/ })).toBeVisible();
  for (const b of ['Error', 'Defect', 'Failure', 'Failure']) await page.getByRole('button', { name: b, exact: true }).click();
  await page.getByRole('button', { name: 'Next card' }).click();
  await page.getByRole('button', { name: /Every day/ }).click(); // a wrong answer never ends the lesson
  await expect(page.getByRole('button', { name: 'Next card' })).toHaveCount(0);
  await page.getByRole('button', { name: /Only when somebody/ }).click();
  await page.getByRole('button', { name: 'Next card' }).click();
  await page.getByRole('button', { name: /Check that the environment/ }).click();
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.getByRole('link', { name: /^Next: The seven principles/ })).toBeFocused();
  await page.getByRole('link', { name: 'Stop here, it is saved' }).click();
  await expect(page.locator('.hero-title')).toHaveText('The seven principles');
  await expect(page.getByText('1 small win today')).toBeVisible();
});

test('Java: a compile error is explained, the draft survives a reload, the fix wins', async ({ page }) => {
  await page.goto('/#/java/java-hello');
  await page.getByRole('button', { name: 'Got it, show my job' }).click();
  const code = (end) => `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Build 412 is ready for testing")${end}\n        System.out.println("Tester on duty: Silk");\n    }\n}`;
  await write(page, code(''));
  await page.getByRole('button', { name: 'Check my code' }).click();
  await expect(page.getByText('Line 3 needs a look')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/A semicolon is missing/)).toBeVisible();
  await page.reload();
  await expect(page.locator('.cm-content')).toContainText('Tester on duty: Silk');
  await write(page, code(';'));
  await page.keyboard.press('ControlOrMeta+Enter');
  await expect(page.getByTestId('win')).toBeVisible({ timeout: 30_000 });
});

test('CTF: a script in the page runs in its own frame and gives the flag', async ({ page }) => {
  await page.goto('/#/ctf/ctf-xss');
  await page.getByLabel('Address bar').fill('/search?q=<script>alert(document.cookie)</script>');
  await page.getByRole('button', { name: 'Go', exact: true }).click();
  const popup = page.getByRole('alertdialog');
  await expect(popup).toContainText('NIBBL{');
  const flag = (await popup.textContent()).match(/NIBBL\{[^}]+\}/)[0];
  await page.getByLabel('Found it?').fill('NIBBL{wrong}');
  await page.getByRole('button', { name: 'Send flag' }).click();
  await expect(page.getByRole('alert')).toContainText('Not the flag');
  await page.getByLabel('Found it?').fill(flag);
  await page.getByRole('button', { name: 'Send flag' }).click();
  await expect(page.getByTestId('win')).toBeVisible();
});

test('CTF: the filter can be beaten with an image', async ({ page }) => {
  await page.goto('/#/ctf/ctf-xss-filter');
  const site = page.frameLocator('iframe[title="Nibbl Staging"]');
  await site.locator('[name=text]').fill('<img src=x onerror="alert(document.cookie)">');
  await site.getByRole('button').click();
  await expect(page.getByRole('alertdialog')).toContainText('NIBBL{');
});

test('CTF: cookies, decoder and repeater work together', async ({ page }) => {
  await page.goto('/#/ctf/ctf-cookie');
  await page.getByRole('tab', { name: 'Decoder' }).click();
  await page.getByLabel('Input').fill('{"user":"ana","role":"admin"}');
  await page.getByRole('button', { name: 'Text → Base64' }).click();
  const value = await page.getByLabel('Output').inputValue();
  await page.getByRole('tab', { name: 'Cookies' }).click();
  await page.getByLabel('Cookie session').fill(value);
  await page.getByLabel('Address bar').fill('/admin');
  await page.getByRole('button', { name: 'Go', exact: true }).click();
  await expect(page.frameLocator('iframe[title="Nibbl Staging"]').getByText('NIBBL{')).toBeVisible();

  await page.goto('/#/ctf/ctf-pin');
  const site = page.frameLocator('iframe[title="Nibbl Staging"]');
  await site.locator('[name=pin]').fill('0000');
  await site.getByRole('button').click();
  await page.getByRole('tab', { name: 'Request' }).click();
  await page.getByRole('textbox', { name: 'Body' }).fill('pin={n}');
  await page.getByText('Repeat with numbers').click();
  await page.getByRole('textbox', { name: 'From' }).fill('0700');
  await page.getByRole('textbox', { name: 'to', exact: true }).fill('0799');
  await page.getByRole('button', { name: 'Repeat', exact: true }).click();
  await page.locator('.runs .odd button').first().click();
  await expect(site.getByText('NIBBL{')).toBeVisible();
});

test('focus mode hides everything but the exercise', async ({ page }) => {
  await page.goto('/#/sql/sql-select');
  await page.getByRole('button', { name: 'Focus' }).click();
  await expect(page.locator('header.top')).toBeHidden();
  await expect(page.locator('.silk')).toHaveCount(0);
  await page.getByRole('button', { name: 'Leave focus' }).click();
  await expect(page.locator('header.top')).toBeVisible();
});

test('the map opens and links into the course', async ({ page }) => {
  await page.goto('/#/map');
  await page.getByRole('link', { name: /JUnit 5/ }).click();
  await expect(page).toHaveURL(/#\/java\/junit-/);
});
