// When is the button enabled?. The task: https://qa-practice.vercel.app/#/playwright/pw-form
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/nibbl/index.html');
  await page.getByLabel('Email').fill('ana@nibbl.test');
  await page.getByLabel('PIN').fill('1234');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Hi, Ana' })).toBeVisible();
});

test('Pay now needs all three fields', async ({ page }) => {
  await page.getByRole('link', { name: 'Pay' }).click();
  const payNow = page.getByRole('button', { name: 'Pay now' });

});
