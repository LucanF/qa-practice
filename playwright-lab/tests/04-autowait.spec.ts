// Bug hunt: the sleepy test. The task: https://qa-practice.vercel.app/#/playwright/pw-autowait
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/nibbl/index.html');
  await page.getByLabel('Email').fill('ana@nibbl.test');
  await page.getByLabel('PIN').fill('1234');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Hi, Ana' })).toBeVisible();
});

test('shows the balance', async ({ page }) => {
  await page.waitForTimeout(100);
  const text = await page.getByTestId('balance').textContent();
  expect(text).toBe('240 lei');
});
