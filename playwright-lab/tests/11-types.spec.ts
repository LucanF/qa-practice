// Typed test data. The task: https://qa-practice.vercel.app/#/playwright/pw-types
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/nibbl/index.html');
  await page.getByLabel('Email').fill('ana@nibbl.test');
  await page.getByLabel('PIN').fill('1234');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Hi, Ana' })).toBeVisible();
});

type Refused = { amount: string; message: string };

const refused: Refused[] = [
  { amount: '0', message: 'Enter an amount above 0' },
];

for (const { amount, message } of refused) {
  test(`refuses ${amount} lei`, async ({ page }) => {
    await page.getByRole('link', { name: 'Pay' }).click();
    await page.getByLabel('Place').selectOption('Bistro Verde');
    await page.getByLabel('Amount in lei').fill(amount);

  });
}
