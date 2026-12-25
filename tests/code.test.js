import { describe, expect, it } from 'vitest';
import track from '../src/course/code/index.js';
import { checkpointOf, metBefore, moduleSummary } from '../src/course/code/learn.js';
import { WORDS } from '../src/course/code/words.js';
import { join, piecesOf } from '../src/course/code/ui/Lines.jsx';
import { firstDifference } from '../src/course/code/ui/Tests.jsx';
import { wrap } from '../src/course/code/run.js';
import { CONCEPTS } from '../src/course/healer/concepts.js';
import { answered, dueToday, learned, slipped, stateOf, underneath } from '../src/course/healer/healer.js';
import { slipOf } from '../src/course/healer/slips.js';
import { mergeProgress } from '../src/lib/progress.js';
import { broken, codeOnly } from '../src/course/java/harness.js';

const all = track.chapters.flatMap((c) => c.missions);
const guided = all.filter((m) => m.kind === 'guided');
const words = (s) => s.replace(/```[\s\S]*?```/g, '').split(/\s+/).filter((w) => /\w/.test(w)).length;

describe('programming from zero: content', () => {
  it('has 8 modules with 6 missions, and 4 projects', () => {
    expect(track.chapters.map((c) => c.missions.filter((m) => m.kind === 'guided').length)).toEqual(Array(8).fill(6));
    expect(all.filter((m) => m.kind === 'project')).toHaveLength(4);
    for (const c of track.chapters) expect(checkpointOf(c).title).toMatch(/^Checkpoint/);
  });
  it('keeps every text short', () => {
    for (const m of guided) {
      expect(words(m.idea), `${m.id} idea`).toBeLessThanOrEqual(75);
      expect(words(m.work), `${m.id} work`).toBeLessThanOrEqual(50);
      expect(words(m.uni.say), `${m.id} uni`).toBeLessThanOrEqual(55);
      for (const t of [m.change, m.write]) expect(words(t.task), `${m.id} task`).toBeLessThanOrEqual(55);
      for (const k of ['term', 'ro', 'say', 'q', 'a']) expect(m.uni[k], `${m.id} uni.${k}`).toBeTruthy();
      expect(m.uni.course, m.id).toHaveLength(2);
    }
  });
  it('every task can be checked and has hints', () => {
    for (const t of [...guided.flatMap((m) => [m.change, m.write]), ...all.flatMap((m) => m.steps || [])]) {
      expect(t.expected ?? t.checks ?? t.cases, t.task).toBeTruthy();
      expect(t.hint || t.hints?.length, t.task).toBeTruthy();
      expect(broken(t, codeOnly(t.solution)), t.task).toBeFalsy();
    }
  });
  it('every [[word]] is in the dictionary', () => {
    for (const m of all) for (const [, w] of JSON.stringify(m).matchAll(/\[\[([^\]\"]+)\]\]/g)) expect(WORDS[(w.split('|')[1] || w).toLowerCase()], `${m.id}: ${w}`).toBeTruthy();
  });
  it('every question has different options and one right answer', () => {
    for (const l of [...guided.map((m) => m.look), ...Object.values(CONCEPTS).flatMap((c) => c.asks)]) {
      expect(new Set(l.options).size, l.code).toBe(l.options.length);
      expect(l.options[l.a], l.code).toBeTruthy();
      expect(l.why, l.code).toBeTruthy();
    }
  });
  it('the solution can be cut into lines and put together again', () => {
    for (const m of guided) { const { pieces, wrap: w } = piecesOf(m.write.solution); expect(join(pieces, w).replace(/\s+/g, ' '), m.id).toBe(m.write.solution.replace(/\s+/g, ' ')); }
  });
});

describe('running code', () => {
  it('puts the class around the code without moving a line', () => {
    const src = 'import java.io.*;\nvoid main() {\n    IO.println(1);\n}';
    expect(wrap(src).file.split('\n')[2]).toBe('    IO.println(1);');
  });
  it('finds the first line that is different', () => {
    expect(firstDifference('a\nb\n', 'a\nb')).toBe(null);
    expect(firstDifference('a\nb', 'a\nc')).toEqual([2, 'b', 'c']);
    expect(firstDifference('a', 'a\nb')).toEqual([2, undefined, 'b']);
  });
});

describe('the learning healer', () => {
  const D = 20000;
  it('every mission has its idea, and it builds only on earlier ones', () => {
    const order = guided.map((m) => m.concept);
    expect(new Set(order).size).toBe(order.length);
    expect(Object.keys(CONCEPTS).sort()).toEqual([...order].sort());
    for (const [id, c] of Object.entries(CONCEPTS)) { expect(c.asks.length, id).toBeGreaterThan(1); for (const n of c.needs) expect(order.indexOf(n), `${id} needs ${n}`).toBeLessThan(order.indexOf(id)); }
  });
  it('is solid after three right answers on three different days', () => {
    let s = learned(undefined, D);
    expect(stateOf(s)).toBe('learning');
    expect(answered(s, true, D)).toBe(s); // too early: nothing moves
    const days = [];
    while (stateOf(s) !== 'solid') { days.push(s.due - D); s = answered(s, true, s.due); }
    expect(days).toEqual([1, 4, 11]);
  });
  it('needs care after the second slip, and a right answer brings it back tomorrow', () => {
    let s = slipped(undefined, D);
    expect(stateOf(s)).toBe('learning');
    s = slipped(s, D);
    expect(stateOf(s)).toBe('care');
    s = answered(s, true, D);
    expect([stateOf(s), s.due]).toEqual(['learning', D + 1]);
    expect(stateOf(slipped(undefined, D, { big: true }))).toBe('care');
  });
  it('asks at most three questions a day, the ones in need first', () => {
    const skills = Object.fromEntries(['print', 'variable', 'type', 'expr'].map((id, i) => [id, { box: 1, due: D - i, slips: 0, care: id === 'print' ? 1 : 0 }]));
    expect(dueToday(skills, D)).toEqual(['print', 'expr', 'type']);
    expect(dueToday({ gone: { due: 0 } }, D)).toEqual([]);
    expect(dueToday({ print: { box: 1, due: D + 1, care: 0 } }, D)).toEqual([]);
  });
  it('goes one level down to the weakest base', () => {
    expect(underneath('print')).toBe(null);
    expect(CONCEPTS['for-each'].needs).toContain(underneath('for-each'));
    expect(underneath('for-each', { total: { box: 1, care: 1 }, list: { box: 3, care: 0 } })).toBe('total');
  });
  it('recognises the usual slips', () => {
    const m = guided.at(-1);
    const met = metBefore(m.id);
    const slip = (r, code = '') => slipOf({ checks: [], ...r }, code, m, met);
    expect(slip({ error: "Main.java:3: error: ';' expected" })).toBe('print');
    expect(slip({ error: 'cannot find symbol\n  symbol:   variable total' }, 'for (;;) { int total = 0; }\nIO.println(total);')).toBe('scope');
    expect(slip({ error: 'cannot find symbol\n  symbol:   variable City' }, 'String city = ""; IO.println(City);')).toBe('error');
    expect(slip({ error: 'cannot find symbol\n  symbol:   variable x' })).toBe('variable');
    expect(slip({ error: 'incompatible types: String cannot be converted to int' })).toBe('input');
    expect(slip({ error: 'missing return statement' })).toBe('return');
    expect(slip({ crash: 'java.lang.IndexOutOfBoundsException' })).toBe('off-by-one');
    expect(slip({ crash: 'Your program ran for too long.' })).toBe('while');
    expect(slip({}, 'if (word == "yes") {}')).toBe('text-equal');
    expect(slip({}, 'for (int i = 0; i <= s.length(); i++) {}')).toBe('off-by-one');
    expect(slip({}, 'for (int i = 0; i < 3; i++);')).toBe('for');
    expect(slip({ checks: [{ ok: false, rule: true }] })).toBe(null);
  });
  it('does not blame an idea that comes later', () => {
    const first = guided[0];
    expect(slipOf({ crash: 'IndexOutOfBoundsException', checks: [] }, '', first, metBefore(first.id))).toBe(first.concept);
  });
});

describe('progress of two devices', () => {
  it('keeps the newer state of an idea and the higher counters', () => {
    const m = mergeProgress({ skills: { print: { box: 3, at: 5 }, type: { box: 1, at: 1 } }, stats: { a: { runs: 4, hints: 1 } }, updatedAt: 1 }, { skills: { print: { box: 1, at: 2 }, type: { box: 2, at: 9 } }, stats: { a: { runs: 2, solutions: 1 } }, updatedAt: 2 });
    expect([m.skills.print.box, m.skills.type.box]).toEqual([3, 2]);
    expect(m.stats.a).toEqual({ runs: 4, hints: 1, solutions: 1 });
  });
  it('accepts an emptied record', () => { expect(mergeProgress({ labs: { a: 1 }, updatedAt: 5 }, {}).labs).toEqual({ a: 1 }); });
  it('counts per module, without any code', () => {
    const s = moduleSummary({ labs: { 'code-print': 1 }, stats: { 'code-print': { runs: 3, hints: 1 }, 'code-type': { runs: 9 } } });
    expect(s[0]).toEqual({ module: 1, name: 'Your first program', done: 1, of: 6, runs: 3, hints: 1, solutions: 0 });
  });
});
