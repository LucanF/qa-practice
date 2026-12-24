// Log in. The task: https://qa-practice.vercel.app/#/playwright/pw-first
import { test, expect } from '@playwright/test';

test('Ana can log in', async ({ page }) => {
  await page.goto('/nibbl/index.html');
  await page.getByLabel('Email').fill('ana@nibbl.test');
  // PIN, button, and the check
});
