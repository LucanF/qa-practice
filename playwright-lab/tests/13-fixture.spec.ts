// Your own fixture. The task: https://qa-practice.vercel.app/#/playwright/pw-fixture
import { test as base, expect, type Page } from '@playwright/test';

const test = base.extend<{ loggedIn: Page }>({
  loggedIn: async ({ page }, use) => {
    await page.goto('/nibbl/index.html');
    // log in
    await use(page);
  },
});

test('shows the balance', async ({ loggedIn }) => {
  await expect(loggedIn.getByTestId('balance')).toHaveText('240 lei');
});
