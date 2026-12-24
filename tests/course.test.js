import { describe, expect, it } from 'vitest';
import { TRACKS, SKILLS, missionsOf, nextOnRoute, routeCoversEverything, skillMissions } from '../src/course/tracks.js';
import { checkMessage, checkReport } from '../src/course/work/check.js';
import { shuffled } from '../src/course/ui/shuffle.js';
import { explainError } from '../src/course/ui/explain.js';
import { mergeProgress } from '../src/lib/progress.js';
import { findTests } from '../src/course/java/harness.js';

const all = TRACKS.flatMap((t) => missionsOf(t).map((m) => ({ ...m, track: t.id })));

describe('course content', () => {
  it('has unique ids, titles and times', () => {
    expect(new Set(all.map((m) => m.id)).size).toBe(all.length);
    for (const m of all) { expect(m.title, m.id).toBeTruthy(); expect(m.min, m.id).toBeGreaterThan(0); }
  });
  it('code missions have a task, starter, solution and at least one hint', () => {
    for (const m of all.filter((x) => ['java', 'playwright', 'sql'].includes(x.track))) {
      for (const k of ['idea', 'task', 'starter', 'solution', 'why']) expect(m[k], `${m.id}.${k}`).toBeTruthy();
      expect(m.hints?.length, m.id).toBeGreaterThan(0);
      expect(m.starter, m.id).not.toBe(m.solution);
    }
  });
  it('the suggested route and the skill map reach every mission', () => {
    expect(routeCoversEverything()).toBe(true);
    const mapped = new Set(SKILLS.flatMap((g) => g.items.flatMap(([, ref]) => skillMissions(ref))).map((m) => m.id));
    expect(all.filter((m) => !mapped.has(m.id)).map((m) => m.id)).toEqual([]);
    const labs = {};
    for (let i = 0; i < all.length; i++) labs[nextOnRoute({ labs }).mission.id] = 1;
    expect(nextOnRoute({ labs })).toBe(null);
  });
  it('theory stays short: one small idea per card', () => {
    for (const m of all.filter((x) => x.kind === 'cards')) {
      for (const c of m.cards) {
        expect(c.say.split(/\s+/).length, `${m.id}: ${c.say}`).toBeLessThanOrEqual(45);
        const d = c.do;
        expect(d.why, m.id).toBeTruthy();
        if (d.type === 'pick') expect(d.options[d.a], d.q).toBeTruthy();
        if (d.type === 'sort') { for (const [, b] of d.items) expect(d.buckets[b], d.q).toBeTruthy(); }
        if (d.type === 'order') expect(new Set(d.items).size, d.q).toBe(d.items.length);
        if (d.type === 'spot') expect(d.items.some((x) => x[1]) && d.items.some((x) => !x[1]), d.q).toBe(true);
      }
    }
  });
  it('every decision has exactly one best answer, and not always in the same place', () => {
    const steps = all.filter((m) => m.kind === 'decision').flatMap((m) => m.steps);
    for (const s of steps) expect(s.options.filter((o) => o[1] === 2).length, s.say).toBe(1);
    expect(new Set(steps.map((s) => s.options.findIndex((o) => o[1] === 2))).size).toBe(3);
  });
});

/** Reads the model report back into the form fields. */
function fill(m) {
  const t = m.model;
  const part = (from, to) => t.split(from)[1].split(to)[0].trim();
  const env = part(/Actual: .*\n\n/, '\nReproducible');
  return { title: t.split('\n')[0], steps: part('Steps\n', '\n\nExpected'), expected: part('Expected: ', '\nActual'), actual: part('Actual: ', '\n\n'), environment: env, build: env, frequency: t.match(/Reproducible: (.*)/)[1], severity: m.severity[0], priority: m.priority[0], files: m.good };
}
describe('a day at work', () => {
  it('the model answers pass, and lazy ones do not', () => {
    for (const m of all.filter((x) => x.kind === 'message')) {
      expect(checkMessage(m, m.model).filter((c) => !c.ok), m.id).toEqual([]);
      expect(checkMessage(m, 'It does not work, please fix.').some((c) => !c.ok), m.id).toBe(true);
    }
    for (const m of all.filter((x) => x.kind === 'report')) {
      expect(checkReport(m, fill(m)).filter((c) => !c.ok), m.id).toEqual([]);
      expect(checkReport(m, { title: 'It is broken', steps: 'click', files: [] }).every((c) => !c.ok), m.id).toBe(true);
    }
  });
});

describe('helpers', () => {
  it('shuffles, but never into the original order', () => {
    for (const seed of ['a', 'b', 'c', 'd', 'e', 'f']) { const s = shuffled([1, 2, 3], seed); expect([...s].sort()).toEqual([0, 1, 2]); expect(s).not.toEqual([0, 1, 2]); }
  });
  it('explains compiler errors in plain words', () => {
    expect(explainError("Main.java:3: error: ';' expected")).toContain('semicolon');
    expect(explainError('something new')).toBe('');
  });
  it('keeps the wins of both devices when progress is merged', () => {
    const m = mergeProgress({ days: { '2027-01-18': 3 }, labs: { a: 1 }, updatedAt: 1 }, { days: { '2027-01-18': 1, '2027-01-19': 2 }, labs: { b: 1 }, updatedAt: 2 });
    expect(m.days).toEqual({ '2027-01-18': 3, '2027-01-19': 2 });
    expect(m.labs).toEqual({ a: 1, b: 1 });
  });
  it('finds JUnit tests and expands parameters', () => {
    const { tests } = findTests('class ATest { @Test void one() {} @ParameterizedTest @CsvSource({"1, 2", "3, 4"}) void two(int a, int b) {} }');
    expect(tests.map((t) => t.label)).toEqual(['one()', 'two(1, 2)', 'two(3, 4)']);
  });
});
