// When the server fails. The task: https://qa-practice.vercel.app/#/playwright/pw-error
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/nibbl/index.html');
  await page.getByLabel('Email').fill('ana@nibbl.test');
  await page.getByLabel('PIN').fill('1234');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Hi, Ana' })).toBeVisible();
});

test('recovers after a server error', async ({ page }) => {
  await page.route('**/api/places.json', (route) => route.fulfill({ status: 500 }));

});
