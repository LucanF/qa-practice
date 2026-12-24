// The wrong PIN. The task: https://qa-practice.vercel.app/#/playwright/pw-negative
import { test, expect } from '@playwright/test';

test('a wrong PIN is refused', async ({ page }) => {
  await page.goto('/nibbl/index.html');

});
