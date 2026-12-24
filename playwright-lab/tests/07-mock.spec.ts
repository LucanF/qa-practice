// Fake the backend. The task: https://qa-practice.vercel.app/#/playwright/pw-mock
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/nibbl/index.html');
  await page.getByLabel('Email').fill('ana@nibbl.test');
  await page.getByLabel('PIN').fill('1234');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Hi, Ana' })).toBeVisible();
});

test('shows a closed place', async ({ page }) => {
  // 1. route  2. open Places  3. check
});
