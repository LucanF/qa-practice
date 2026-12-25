// Plays every level with the real Java engine: the solution earns three stars, the start code does not get out.
import { expect, test } from '@playwright/test';
import { LEVELS } from '../src/games/night/levels.js';

const open = async (page, level, code) => {
  await page.addInitScript(([id, text]) => { localStorage.setItem('qa-practice-game-sound-v1', '0'); if (text) localStorage.setItem(`qa-practice-draft:${id}`, text); }, [level.id, code]);
  await page.goto(`/#/night/${level.id}`);
  await expect(page.locator('.cm-content')).toBeVisible({ timeout: 30000 });
};
const run = async (page) => {
  await page.locator('#night-run').click();
  await page.getByRole('button', { name: 'To the end' }).click({ timeout: 60000 });
};

for (const level of LEVELS) {
  test(`${level.id}: the solution earns three stars`, async ({ page }) => {
    test.setTimeout(90000);
    await open(page, level, level.solution);
    await run(page);
    await expect(page.getByTestId('verdict')).toHaveAttribute('data-stars', '3');
    await page.goto('/#/night');
    await expect(page.locator(`a[href="#/night/${level.id}"]`).last().getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
  });
  test(`${level.id}: the start code does not get out`, async ({ page }) => {
    test.setTimeout(90000);
    await open(page, level);
    await run(page);
    await expect(page.getByTestId('verdict').locator('.is-bad')).toBeVisible();
  });
}

test('a compiler error names the line, and the buttons type code', async ({ page }) => {
  test.setTimeout(90000);
  await open(page, LEVELS[0], 'void main() {\n    move()\n}');
  await page.locator('#night-run').click();
  await expect(page.getByTestId('verdict')).toContainText('Look at line 2.', { timeout: 60000 });
  await page.getByRole('button', { name: /^grab\(\)/ }).click();
  await expect(page.locator('.cm-content')).toContainText('grab();');
});

test('a loop that never ends is stopped with a clear message', async ({ page }) => {
  test.setTimeout(90000);
  await open(page, LEVELS[0], 'void main() {\n    while (true) {\n        turnLeft();\n    }\n}');
  await run(page);
  await expect(page.getByTestId('verdict')).toContainText('Does your loop ever end?');
});
