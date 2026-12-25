import { describe, expect, it } from 'vitest';
import track from '../src/course/code/index.js';
import sqlTrack from '../src/course/sql/index.js';
import { KINDS, MACHINES, STATIONS, folded, outputOf, programsOf, searchOf, sortingOf } from '../src/course/code/play/kinds.js';
import { wrongSql } from '../src/course/code/play/check.js';
import initSqlJs from 'sql.js';

const lessons = [track, sqlTrack].flatMap((t) => t.chapters.flatMap((c) => c.missions)).filter((m) => m.kind !== 'project');
const played = lessons.filter((m) => m.play);
const screens = played.flatMap((m) => m.play.map((s) => [`${m.id}: ${s.title}`, s]));
const words = (t) => t.split(/\s+/).filter((w) => /\w/.test(w)).length;

describe('the Play screens', () => {
  it('every lesson has them, and ends with the picture next to the code', () => {
    expect(lessons.filter((m) => !m.play).map((m) => m.id)).toEqual([]);
    for (const m of played) {
      expect(m.play.length, m.id).toBeLessThanOrEqual(6);
      expect(m.play.at(-1).kind, m.id).toBe('recap');
      expect(new Set(m.play.map((s) => s.title)).size).toBe(m.play.length);
    }
  });
  it.each(screens)('%s can be solved, and does not start solved', (_, s) => {
    const kind = KINDS[s.kind];
    if (kind.done) return;
    if (kind.tap) {
      for (let n = 0; n < kind.size(s); n++) expect(kind.react(s, n, kind.right(s, n)).ok).toBe(true);
      return;
    }
    const good = kind.solve(s);
    expect(kind.ready(s, good)).toBe(true);
    expect(kind.grade(s, good)).toMatchObject({ ok: true, say: expect.any(String) });
    expect(kind.grade(s, kind.start(s)).ok).toBe(false);
  });
  it.each(screens)('%s is short, and every mistake gets an answer', (_, s) => {
    expect(words(s.say || '')).toBeLessThanOrEqual(35);
    if (s.kind === 'knobs' || s.kind === 'query') {
      expect(Object.keys(s.outputs)).toHaveLength(s.knobs.reduce((n, k) => n * k.length, 1));
      for (const k of Object.keys(s.outputs)) expect(KINDS[s.kind].grade(s, k.split('').map(Number)).say, `${k} ${outputOf(s, k.split(''))}`).toBeTruthy();
    }
    if (s.kind === 'boxes' || s.kind === 'memory') for (const [n, step] of s.steps.entries()) { expect(s.code.split('\n')[step.line]?.trim(), step.q).toBeTruthy(); for (const x of step.options.keys()) expect(KINDS[s.kind].react(s, n, x).say, step.q).toBeTruthy(); }
    if (s.kind === 'halve') { expect(s.data.length % 2).toBe(1); expect(s.data).toContain(s.find); for (const [n, x] of searchOf(s).entries()) for (const y of x.open ? s.data.keys() : ['left', 'right']) expect(KINDS.halve.react(s, n, y).say || y === x.x).toBeTruthy(); }
    if (s.kind === 'bubble') expect(sortingOf(s).some((x) => x.x === 'swap')).toBe(true);
    if (s.kind === 'stream') for (const m of s.pool) expect(STATIONS[m]).toBeTruthy();
    if (s.kind === 'fold') { expect(folded(s, s.steps.length)).toHaveLength(1); for (const [n, step] of s.steps.entries()) expect(folded(s, n)[step.hit]).toMatch(/^[-+*/%]$/); }
    if (s.kind === 'sort') { for (const x of s.items) { expect(s.bins[x.bin]).toBeTruthy(); expect(x.why).toBeTruthy(); } expect(s.why).toBeTruthy(); }
    if (s.kind === 'pipe') {
      for (const m of s.pool) expect(MACHINES[m]).toBeTruthy();
      const orders = s.pool.flatMap((_, a) => [[a], ...s.pool.map((__, b) => [a, b]).filter(([x, y]) => x !== y)]);
      for (const v of orders) expect(KINDS.pipe.grade(s, v).say).toBeTruthy();
    }
    if (s.kind === 'spot') for (const a of s.asks) { const [y, x] = a.a.split('.'); expect(s.rows[y].split('|')[x].trim()).toBeTruthy(); }
  });
  it('real SQLite says the same as every table and every setting', async () => {
    const SQL = await initSqlJs();
    for (const m of played) for (const x of programsOf(m.play).filter((p) => p.sql)) expect(wrongSql(x, new SQL.Database()), m.id).toBe('');
  });
});
