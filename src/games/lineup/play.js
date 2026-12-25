// Runs the player's query in both cities and says who stays in the light.
import { CITIES, scriptOf } from './levels.js';

const list = (names) => (names.length < 3 ? names.join(' and ') : `${names.slice(0, 2).join(', ')} and ${names.length - 2} more`);

/** What one query returns in one city, on a fresh database. Throws what SQLite says. */
export function ask(SQL, level, city, sql) {
  const db = new SQL.Database();
  try {
    db.run(scriptOf(level, city));
    return db.exec(sql).at(-1) || { columns: [], values: [] };
  } finally { db.close(); }
}
export function namesIn(table) {
  const at = table.columns.findIndex((c) => c.toLowerCase().replace(/^.*\./, '') === 'name');
  return at < 0 ? null : [...new Set(table.values.map((r) => String(r[at])))];
}

/** Gives { error } or { cities: [{ city, table, lit, thief, ok, say }] }. It stops at the first city that goes wrong. */
export function solve(SQL, level, sql) {
  if (!sql.replace(/--[^\n]*/g, '').trim()) return { error: 'Write a query first.' };
  const cities = [];
  for (const [i, city] of CITIES.entries()) {
    let table;
    try { table = ask(SQL, level, city, sql); } catch (e) { return { error: e.message }; }
    const lit = namesIn(table);
    if (table.columns.length && !lit) return { error: 'The police need a name. Show the column `name`.' };
    const [thief] = namesIn(ask(SQL, level, city, level.solution));
    const found = lit || [];
    const ok = found.length === 1 && found[0] === thief;
    const more = i ? `In ${CITIES[0]} it worked. In ${city} ` : '';
    const say = ok ? `${thief} it is.`
      : !found.length ? `${more ? `${more}nobody` : 'Nobody'} fits. ${i ? 'Did you write something that is only true in the first city?' : 'Is one clue too strict?'}`
        : found.includes(thief) ? `${more}${found.length} people fit: ${list(found)}. The police can take only one. Which clue did you not use yet?`
          : `${more}${found.length === 1 ? `${found[0]} fits your query, but not the clues` : `${found.length} people fit your query, but the thief is not one of them`}. Read the clues once more.`;
    cities.push({ city, table, lit: found, thief, ok, say });
    if (!ok) break;
  }
  return { cities, solved: cities.length === CITIES.length && cities.every((c) => c.ok) };
}

export async function play(level, sql) {
  const { loadSqlite } = await import('../../course/sql/engine.js');
  try { return solve(await loadSqlite(), level, sql); } catch { return { error: 'The database could not start. Check your connection and try again.' }; }
}
