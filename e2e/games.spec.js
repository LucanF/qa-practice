// Plays every level of "The Lineup" and "Bug Defense" with the real engines: the solution wins three stars, the start does not win.
import { expect, test } from '@playwright/test';
import { LEVELS as CASES } from '../src/games/lineup/levels.js';
import { LEVELS as ROADS } from '../src/games/defense/levels.js';

const shots = process.env.SHOTS;
const open = async (page, game, level, code) => {
  await page.addInitScript(([id, text]) => { localStorage.setItem('qa-practice-game-sound-v1', '0'); if (text) localStorage.setItem(`qa-practice-draft:${id}`, text); }, [level.id, code]);
  await page.goto(`/#/${game}/${level.id}`);
  await expect(page.locator('.cm-content')).toBeVisible({ timeout: 30000 });
};
const verdict = (page) => page.getByTestId('verdict');
const photo = async (page, name) => { if (shots) await page.screenshot({ path: `${shots}/${name}.png` }); };

test.use({ channel: 'chromium' });
test.beforeEach(async ({ page }) => { page.on('pageerror', (e) => { throw e; }); });

for (const [game, levels] of [['lineup', CASES], ['defense', ROADS]]) {
  for (const level of levels) {
    test(`${level.id}: the solution earns three stars, the start code does not win`, async ({ page }) => {
      test.setTimeout(120000);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page, game, level);
      await photo(page, `${level.id}-wide-a`);
      await page.locator(`#${game}-run`).click();
      await expect(verdict(page).locator('.is-bad')).toBeVisible({ timeout: 60000 });
      await photo(page, `${level.id}-wide-b`);
      await open(page, game, level, level.solution);
      await page.reload();
      await page.locator(`#${game}-run`).click();
      await expect(verdict(page)).toHaveAttribute('data-stars', '3', { timeout: 60000 });
      await photo(page, `${level.id}-wide-c`);
      await page.goto(`/#/${game}`);
      await expect(page.locator(`a[href="#/${game}/${level.id}"]`).last().getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
    });
  }
}

test.describe('on a phone, with motion', () => {
  test.use({ viewport: { width: 375, height: 740 } });
  for (const [game, level] of [['lineup', CASES[0]], ['lineup', CASES[6]], ['defense', ROADS[1]], ['defense', ROADS[7]]]) {
    test(`${level.id} plays its film and fits`, async ({ page }) => {
      test.setTimeout(120000);
      await open(page, game, level, level.solution);
      await photo(page, `${level.id}-phone-a`);
      await page.locator(`#${game}-run`).click();
      await expect(verdict(page)).toHaveAttribute('data-stars', '3', { timeout: 60000 });
      await photo(page, `${level.id}-phone-b`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }
});

test('a name typed by hand works in one city only, and a hint costs one star', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'lineup', CASES[0], "SELECT name FROM suspects WHERE name = 'Horia'");
  await page.locator('#lineup-run').click();
  await expect(verdict(page)).toContainText('In Cluj it worked. In Iasi nobody fits.');
  await page.getByRole('button', { name: 'Give me a hint' }).click();
  await page.locator('.cm-content').fill(CASES[0].solution);
  await page.locator('#lineup-run').click();
  await expect(verdict(page)).toHaveAttribute('data-stars', '2');
  await page.getByRole('tab', { name: 'Result' }).click();
  await expect(page.locator('.lineup-table')).toContainText('Diana');
});

test('mistakes are explained: SQL that does not run, Java that does not compile, a road without gates', async ({ page }) => {
  test.setTimeout(120000);
  await open(page, 'lineup', CASES[0], 'SELECT name\nFROM suspects\nWHERE hat = green;');
  await page.locator('#lineup-run').click();
  await expect(verdict(page)).toContainText('Text needs single quotes');
  await open(page, 'defense', ROADS[0], ROADS[0].starter.replace('(1));', '(1))'));
  await page.reload();
  await page.locator('#defense-run').click();
  await expect(verdict(page)).toContainText('Look at line 4.', { timeout: 60000 });
  await page.locator('.cm-content').fill('class ShopTest {\n}');
  await page.locator('#defense-run').click();
  await expect(verdict(page)).toContainText('No @Test methods yet');
});
