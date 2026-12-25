import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

test('home shows the content totals and all sections', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'QA Practice' })).toBeVisible();
  for (const name of ['Timed exam', 'Study by topic', 'Interview questions', 'API Testing Lab']) {
    await expect(page.getByRole('heading', { name })).toBeVisible();
  }
});

test('study mode shows the explanation after answering and saves progress', async ({ page }) => {
  await page.goto('/#/study');
  await page.getByLabel('Topic').selectOption('Static testing');
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
  await page.locator('.opt').first().click();
  await expect(page.locator('.exp')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Next' })).toBeEnabled();
  await page.goto('/#/home');
  await page.reload();
  await expect(page.locator('.stat').nth(1)).toContainText('1');
});

test('exam with feedback at the end shows a score and a review list', async ({ page }) => {
  await page.goto('/#/exam');
  await page.getByLabel('Questions').selectOption('10');
  await page.getByLabel('Feedback').selectOption('0');
  await page.getByRole('button', { name: 'Start' }).click();
  for (let i = 0; i < 10; i++) {
    await page.locator('.opt').first().click();
    await expect(page.locator('.exp')).toHaveCount(0);
    await page.getByRole('button', { name: i === 9 ? 'Finish' : 'Next', exact: true }).click();
  }
  await expect(page.locator('.score .big')).toHaveText(/\d+%/);
  await expect(page.getByText('By topic, weakest first')).toBeVisible();
});

test('interview card reveals key points and records a rating', async ({ page }) => {
  await page.goto('/#/interview');
  await page.getByRole('button', { name: 'Start' }).click();
  await page.getByRole('button', { name: 'Show key points' }).click();
  await expect(page.getByText('Key points to cover')).toBeVisible();
  await page.getByRole('button', { name: 'Know it' }).click();
  await expect(page.getByText(/Card 2 of/)).toBeVisible();
});

test('API Lab: the whole sandbox suite passes in the browser', async ({ page }) => {
  await page.goto('/#/api-lab');
  await page.getByRole('button', { name: /^Run \d+ tests$/ }).click();
  await expect(page.locator('.summary .ok')).toHaveText(/54 passed/);
  await expect(page.locator('.summary .bad')).toHaveCount(0);
});

test('API Lab: negative filter only lists negative tests', async ({ page }) => {
  await page.goto('/#/api-lab');
  await page.getByLabel('Type').selectOption('negative');
  await expect(page.locator('.case .tag.happy')).toHaveCount(0);
  await expect(page.locator('.case .tag.negative').first()).toBeVisible();
});

test('API Lab playground keeps state between requests until reset', async ({ page }) => {
  await page.goto('/#/api-lab');
  await page.getByRole('tab', { name: 'Playground' }).click();
  await page.getByRole('button', { name: 'Place order (Alice)' }).click();
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.locator('.http').first()).toContainText('201 Created');
  await expect(page.locator('.http').first()).toContainText('"id": 5002');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.locator('.http').first()).toContainText('"id": 5003');
});

test('leaving an exam and coming back resumes it', async ({ page }) => {
  await page.goto('/#/exam');
  await page.getByLabel('Questions').selectOption('10');
  await page.getByRole('button', { name: 'Start' }).click();
  await page.locator('.opt').first().click();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  const question = await page.locator('h2, .q').first().textContent();
  await page.getByRole('link', { name: 'Home' }).first().click();
  await page.getByRole('button', { name: 'Practice' }).click();
  await page.getByRole('link', { name: 'Exam', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Start', exact: true })).toHaveCount(0); // exact: an answer may contain the word
  await expect(page.locator('h2, .q').first()).toHaveText(question);
});

test('Terminal Lab runs commands and ticks off tasks', async ({ page }) => {
  await page.goto('/#/terminal');
  const input = page.getByLabel('Terminal command');
  await input.fill('pwd');
  await input.press('Enter');
  await expect(page.locator('.term pre.out').last()).toHaveText('/home/tester');
  await expect(page.getByText('1/10 tasks done')).toBeVisible();
  await input.fill('cat logs/app.log | grep ERROR | wc -l');
  await input.press('Enter');
  await expect(page.locator('.term pre.out').last()).toHaveText('2');
});

test('OWASP Top 10 page lists all 10 categories with links', async ({ page }) => {
  await page.goto('/#/owasp');
  await expect(page.locator('.case.owasp')).toHaveCount(10);
  await page.getByText('Broken Access Control').click();
  await expect(page.getByRole('link', { name: /Read A01:2025/ })).toHaveAttribute('href', /top10\.owasp\.org\/2025\/A01/);
});

test('Labs dropdown in the header opens both labs', async ({ page }) => {
  await page.goto('/#/home');
  await page.getByRole('button', { name: 'Labs' }).click();
  await page.getByRole('link', { name: 'Terminal Lab' }).click();
  await expect(page.getByRole('heading', { name: 'Terminal Lab' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'API Lab' })).toHaveCount(0);
});

test('OWASP games: IDOR and SQL injection can be won', async ({ page }) => {
  await page.goto('/#/owasp');
  await page.getByLabel('Address bar').fill('/account/orders/1043');
  await page.getByRole('button', { name: 'Go' }).click();
  await expect(page.getByTestId('idor-page')).toContainText('Bob');
  await expect(page.getByText('1/4 badges')).toBeVisible();
  await page.getByRole('tab', { name: /Log in without a password/ }).click();
  await page.getByLabel('Email').fill("' OR '1'='1");
  await page.getByLabel('Password').fill('x');
  await expect(page.getByTestId('sqli-query')).toContainText("email = '' OR '1'='1'");
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByText(/Welcome back/)).toBeVisible();
  await expect(page.getByText('2/4 badges')).toBeVisible();
});

test('Stats lists every lab and counts a won OWASP game', async ({ page }) => {
  await page.goto('/#/owasp');
  await page.getByLabel('Address bar').fill('/account/orders/1043');
  await page.getByRole('button', { name: 'Go' }).click();
  await page.goto('/#/stats');
  await expect(page.getByRole('heading', { name: 'Terminal Lab' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'OWASP games' })).toBeVisible();
  await expect(page.locator('.row', { hasText: 'Badges' })).toContainText('1/4');
});

test('Profile shows level, badges and stats; old #/stats links still work', async ({ page }) => {
  await page.goto('/#/study');
  await page.getByRole('button', { name: 'Start' }).click();
  await page.locator('.opt').first().click();
  await page.getByRole('link', { name: 'Profile' }).click();
  await expect(page.getByRole('heading', { name: 'Guest tester' })).toBeVisible();
  await expect(page.locator('.badge.got', { hasText: 'First steps' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Your stats' })).toBeVisible();
  await page.getByRole('button', { name: 'Reset progress…' }).click();
  await page.getByRole('button', { name: 'Yes, reset everything' }).click();
  await expect(page.locator('.badge.got')).toHaveCount(0);
  await page.goto('/#/stats');
  await expect(page.getByRole('heading', { name: 'Guest tester' })).toBeVisible();
});

test('track switcher filters topics and is remembered', async ({ page }) => {
  await page.goto('/#/study');
  await page.getByRole('radio', { name: /Game QA/ }).click();
  const topics = page.getByLabel('Topic');
  await expect(topics.locator('option', { hasText: 'Game testing' })).toHaveCount(1);
  await expect(topics.locator('option', { hasText: 'API & HTTP' })).toHaveCount(0);
  await page.goto('/#/interview');
  await expect(page.getByRole('radio', { name: /Game QA/ })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByLabel('Topic').locator('option', { hasText: /^Game QA \(/ })).toHaveCount(1);
  await page.getByRole('radio', { name: /Web & software/ }).click();
  await expect(page.getByLabel('Topic').locator('option', { hasText: /^Game QA/ })).toHaveCount(0);
});

test('role level filter shows lead topics only and is remembered', async ({ page }) => {
  await page.goto('/#/study');
  const topics = page.getByLabel('Topic');
  await expect(topics.locator('option', { hasText: 'Lead: strategy' })).toHaveCount(1);
  await page.getByRole('radio', { name: /QA lead/ }).click();
  await expect(topics.locator('option', { hasText: 'Fundamentals' })).toHaveCount(0);
  await expect(topics.locator('option', { hasText: 'Lead: strategy' })).toHaveCount(1);
  await expect(topics.locator('optgroup[label="QA lead"]')).toHaveCount(1);
  await page.getByRole('radio', { name: /Tester/ }).click();
  await expect(topics.locator('option', { hasText: 'Lead: strategy' })).toHaveCount(0);
  await page.getByRole('radio', { name: /QA lead/ }).click();
  await page.goto('/#/interview');
  await expect(page.getByRole('radio', { name: /QA lead/ })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByLabel('Topic').locator('option', { hasText: /^QA lead/ })).toHaveCount(1);
});

test('"Wrong last time" only offers questions answered wrongly', async ({ page }) => {
  await page.goto('/#/study');
  await expect(page.getByRole('button', { name: 'Start' })).toBeEnabled();
  await page.getByLabel('Include').selectOption('wrong');
  await expect(page.getByRole('button', { name: 'Start' })).toBeDisabled();
  await expect(page.getByText('No questions match these filters')).toBeVisible();
});

test('answering the last exam question first does not finish the exam', async ({ page }) => {
  await page.goto('/#/exam');
  await page.getByLabel('Questions').selectOption('10');
  await page.getByRole('button', { name: 'Start' }).click();
  await page.locator('.dots button').last().click();
  await page.locator('.opt').first().click();
  await page.getByRole('button', { name: 'Next unanswered' }).click();
  await expect(page.getByText(/Question 1 of 10/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Finish exam (9 unanswered)' })).toBeVisible();
});

test('the spider reacts to answers and can be hidden', async ({ page }) => {
  await page.goto('/#/study');
  await page.getByRole('button', { name: 'Start' }).click();
  await page.locator('.opt').first().click();
  await expect(page.locator('.silk')).toHaveClass(/m-(happy|sad)/);
  await page.getByRole('button', { name: 'Hide the spider' }).click();
  await expect(page.locator('.silk')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.silk')).toHaveCount(0);
  await page.getByRole('button', { name: 'Show the spider' }).click();
  await expect(page.locator('.silk')).toHaveCount(1);
});
