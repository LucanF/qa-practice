import { beforeAll, describe, expect, it } from 'vitest';
import initSqlJs from 'sql.js';
import { CITIES, LEVELS, filesOf, peopleIn } from '../src/games/lineup/levels.js';
import { ask, namesIn, solve } from '../src/games/lineup/play.js';
import { trackById } from '../src/course/tracks.js';

let SQL;
beforeAll(async () => { SQL = await initSqlJs(); });
const level = (n) => LEVELS[n - 1];
const caught = (l, city, sql) => namesIn(ask(SQL, l, city, sql));

describe('The Lineup', () => {
  it.each(LEVELS.map((l) => [l.id, l]))('%s: one thief per city, and the first query does not find anybody', (_, l) => {
    const good = solve(SQL, l, l.solution);
    expect(good.solved, JSON.stringify(good)).toBe(true);
    const [a, b] = CITIES.map((c) => caught(l, c, l.solution));
    expect([a.length, b.length]).toEqual([1, 1]);
    expect(a[0]).not.toBe(b[0]);
    expect(solve(SQL, l, l.starter)).toMatchObject({ cities: [{ ok: false }] });
    const typed = solve(SQL, l, `SELECT name FROM suspects WHERE name = '${a[0]}'`);
    expect(typed.solved).toBe(false);
    expect(typed.cities).toHaveLength(2);
  });
  it('every clue is needed', () => {
    for (const [l, ...queries] of [
      [level(2), "hat = 'red' AND coat = 'blue'", "coat = 'blue' AND height > 175", "hat = 'red' AND height > 175"],
      [level(3), 'hat IS NULL', "coat = 'red' OR coat = 'green'", "hat IS NULL AND coat = 'red' OR coat = 'green'"],
      [level(4), "name LIKE 'M%a'", "name LIKE 'M%' AND glasses = 'yes'"],
    ]) for (const where of queries) expect(CITIES.some((c) => caught(l, c, `SELECT name FROM suspects WHERE ${where}`).length > 1), where).toBe(true);
    const join = 'SELECT s.name FROM suspects s JOIN visits v ON v.suspect_id = s.id';
    for (const more of ["WHERE v.room = 'vault'", "WHERE v.at > '22:00'"]) expect(solve(SQL, level(6), `${join} ${more}`).solved).toBe(false);
    expect(solve(SQL, level(7), `${join} GROUP BY s.name HAVING COUNT(*) >= 3`).solved).toBe(false);
    // The trap of the last case: two visits, and all the money counts twice.
    const both = "SELECT s.name FROM suspects s JOIN visits v ON v.suspect_id = s.id JOIN transfers t ON t.suspect_id = s.id WHERE v.room = 'vault' AND v.at > '22:00' GROUP BY s.name HAVING SUM(t.lei) > 1000";
    expect(caught(level(9), CITIES[0], both).length).toBe(2);
  });
  it('explains what went wrong', () => {
    expect(solve(SQL, level(1), '-- nothing').error).toContain('query first');
    expect(solve(SQL, level(1), 'SELECT id FROM suspects').error).toContain('name');
    expect(solve(SQL, level(1), 'SELECT nam FROM suspects').error).toContain('nam');
    expect(solve(SQL, level(1), "SELECT name FROM suspects WHERE hat = 'pink'").cities[0].say).toContain('Nobody fits');
  });
  it('has sound data and links', () => {
    const lessons = trackById('sql').chapters.flatMap((c) => c.missions.map((m) => m.id));
    for (const l of LEVELS) {
      expect(lessons).toContain(l.learn);
      for (const city of CITIES) {
        const ids = peopleIn(city).map((p) => p.id);
        expect(new Set(peopleIn(city).map((p) => p.name)).size).toBe(12);
        for (const [name, t] of Object.entries(filesOf(l, city))) { expect(t.data.every((r) => r.length === t.cols.length)).toBe(true); if (name !== 'suspects') expect(t.data.every((r) => ids.includes(r[0]))).toBe(true); }
      }
    }
  });
});
