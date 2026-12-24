// Page Object in TypeScript. The task: https://qa-practice.vercel.app/#/playwright/pw-pom
import { test, expect, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/nibbl/index.html');
  await page.getByLabel('Email').fill('ana@nibbl.test');
  await page.getByLabel('PIN').fill('1234');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Hi, Ana' })).toBeVisible();
});

class PayPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.getByRole('link', { name: 'Pay' }).click();
  }

  async pay(place: string, amount: number) {

  }
}

test('a payment appears in the history', async ({ page }) => {
  const payPage = new PayPage(page);
  await payPage.open();
  await payPage.pay('Taco Loco', 45);

});
