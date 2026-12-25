import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/games/defense/levels.js';
import { gatesIn, lanesOf, outcome } from '../src/games/defense/play.js';
import { TRACKS } from '../src/course/tracks.js';

describe('Bug Defense', () => {
  it('has sound levels', () => {
    const lessons = TRACKS.flatMap((t) => t.chapters.flatMap((c) => c.missions.map((m) => `${t.href}/${m.id}`)));
    for (const l of LEVELS) {
      expect(lessons, l.id).toContain(l.learn);
      expect(lanesOf(l).toSorted((a, b) => a - b)).toEqual([0, ...l.bugs.map((_, i) => i + 1)]);
      expect(lanesOf(l).indexOf(0)).toBe(l.good);
      expect(gatesIn(l.solution).length, l.id).toBeLessThanOrEqual(l.par);
      expect(gatesIn(l.starter).length).toBeGreaterThan(0);
      for (const b of l.bugs.keys()) expect(l.sut).toMatch(new RegExp(`\\b(bug|b|case) *(==|!=)? *${b + 1}\\b`));
    }
  });
  it('knows false alarms, bugs that went live, and gates that see nothing', () => {
    const level = { bugs: [{}, {}], good: 1, par: 2 };
    const runs = (table) => table.flatMap((row, bug) => row.map((ok) => ({ bug, ok, msg: ok ? '' : 'no' })));
    expect(outcome(level, ['a', 'b'], runs([[true, true], [false, true], [true, false]]))).toMatchObject({ solved: true, short: true, useful: [1, 1], lanes: [{ bug: 1, stop: 0 }, { bug: 0, stop: null }, { bug: 2, stop: 1 }] });
    expect(outcome(level, ['a', 'b'], runs([[true, true], [false, true], [true, true]]))).toMatchObject({ solved: false, escaped: [2], useful: [1, 0] });
    expect(outcome(level, ['a', 'b'], runs([[true, false], [false, false], [false, false]]))).toMatchObject({ solved: false, falseAlarm: true });
  });
});
