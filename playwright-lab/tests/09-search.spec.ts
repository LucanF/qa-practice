// Search and empty results. The task: https://qa-practice.vercel.app/#/playwright/pw-search
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/nibbl/index.html');
  await page.getByLabel('Email').fill('ana@nibbl.test');
  await page.getByLabel('PIN').fill('1234');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Hi, Ana' })).toBeVisible();
});

test.describe('places', () => {
  test.beforeEach(async ({ page }) => {
    await page.getByRole('link', { name: 'Places' }).click();
  });

  test('search ignores capital letters', async ({ page }) => {

  });
});
