// The impatient click. The task: https://qa-practice.vercel.app/#/playwright/pw-double
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/nibbl/index.html');
  await page.getByLabel('Email').fill('ana@nibbl.test');
  await page.getByLabel('PIN').fill('1234');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Hi, Ana' })).toBeVisible();
});

test('a double click adds the money once', async ({ page }) => {
  await expect(page.getByTestId('balance')).toHaveText('240 lei');
  await page.getByRole('button', { name: 'Top up' }).click();

});
