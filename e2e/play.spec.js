import { test, expect } from '@playwright/test';
import play from '../src/course/code/play/m1.js';
import { KINDS, MACHINES, folded } from '../src/course/code/play/kinds.js';

test.use({ channel: 'chromium', viewport: { width: 1280, height: 720 } });
test.beforeEach(async ({ page }) => { page.on('pageerror', (e) => { throw e; }); });

const go = (page) => page.locator('.play-foot .btn').last().click();
const fits = async (page, where) => expect(await page.evaluate(() => {
  const b = document.querySelector('.play-body');
  return [document.documentElement.scrollWidth <= innerWidth, b.scrollWidth <= b.clientWidth];
}), where).toEqual([true, true]);

/** Solves one screen with real clicks. */
async function solve(page, s) {
  const kind = KINDS[s.kind];
  if (kind.done) return;
  if (kind.tap) {
    for (let n = 0; n < kind.size(s); n++) {
      const right = kind.right(s, n);
      if (s.kind === 'boxes') await page.locator('.pl-ask button').nth(right).click();
      if (s.kind === 'sort') await page.locator('.bins button').nth(right).click();
      if (s.kind === 'fold') await page.locator('.line.now button').nth(folded(s, n).slice(0, right).filter((t) => /^[-+*/%]$/.test(t)).length).click();
      if (s.kind === 'spot') { const [y, x] = right.split('.'); await page.locator('.pl-spot .row').nth(y).getByRole('button', { name: s.rows[y].split('|')[x].trim(), exact: true }).click(); }
    }
    return;
  }
  const good = kind.solve(s);
  if (s.kind === 'order') for (const k of good) await page.locator('.pl-pool').getByRole('button', { name: s.cards[k].code, exact: true }).click();
  if (s.kind === 'pipe') for (const k of good) await page.locator('.pl-pool button').filter({ has: page.getByText(MACHINES[s.pool[k]].name, { exact: true }) }).click();
  if (s.kind === 'knobs') for (const [i, n] of good.entries()) for (let k = 0; k < n; k++) await page.locator('.pl-knob').nth(i).click();
  if (s.kind === 'share') await page.getByRole('slider').fill(String(good));
  await go(page);
}

for (const [id, screens] of Object.entries(play)) {
  for (const width of [1280, 375]) {
    test(`play ${id} to the end, ${width} px wide`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 375 ? 740 : 720 });
      await page.goto(`/#/code/${id}`);
      for (const [i, s] of screens.entries()) {
        await expect(page.getByRole('heading', { name: s.title })).toBeVisible();
        await fits(page, `${s.title}, at the start`);
        if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${id}-${i}-${width}-a.png` });
        await solve(page, s);
        await expect(page.getByTestId('play-screen')).toHaveAttribute('data-phase', 'ok', { timeout: 8000 });
        await fits(page, `${s.title}, solved`);
        if (process.env.SHOTS) { await page.waitForTimeout(600); await page.screenshot({ path: `${process.env.SHOTS}/${id}-${i}-${width}-b.png` }); }
        await go(page);
      }
      await expect(page.getByRole('heading', { name: 'What will happen?' })).toBeVisible();
    });
  }
}

test('a mistake is explained, help comes after the second one, and the place is kept', async ({ page }) => {
  await page.goto('/#/code/code-print');
  await solve(page, play['code-print'][0]);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Run it' }).click();
  await expect(page.getByTestId('play-say')).toContainText('it is only text');
  await expect(page.getByRole('button', { name: 'Show me' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Run it again' }).click();
  await page.getByRole('button', { name: 'Show me' }).click();
  await expect(page.getByTestId('play-say')).toContainText('calculate first');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Both on one paper' })).toBeVisible();
  await page.getByRole('button', { name: 'Skip to the code' }).click();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'What will happen?' })).toBeVisible();
});

test('works with the keyboard, and without motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/code/code-expressions');
  await page.getByRole('button', { name: 'Do this one: 3 * 4' }).focus();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Do this one: 2 + 12' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Text on the left' })).toBeFocused();
});
