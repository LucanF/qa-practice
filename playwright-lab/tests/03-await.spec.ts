// Bug hunt: the missing await. The task: https://qa-practice.vercel.app/#/playwright/pw-await
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/nibbl/index.html');
  await page.getByLabel('Email').fill('ana@nibbl.test');
  await page.getByLabel('PIN').fill('1234');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Hi, Ana' })).toBeVisible();
});

test('shows the balance', async ({ page }) => {
  expect(page.getByTestId('balance')).toHaveText('240 lei');
  page.getByRole('link', { name: 'Places' }).click();
});
