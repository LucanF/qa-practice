// SQLite in the browser (sql.js). Shared by the SQL lab and the CTF.
let sqlite = null;
export function loadSqlite() {
  sqlite ||= import('sql.js').then((m) => m.default({ locateFile: (f) => `${import.meta.env.BASE_URL}engines/sql/${f}` }));
  sqlite.catch(() => { sqlite = null; });
  return sqlite;
}
export async function openDb(script) {
  const SQL = await loadSqlite();
  const db = new SQL.Database();
  db.run(script);
  return db;
}

const last = (db, sql) => { const r = db.exec(sql); return r.length ? r.at(-1) : { columns: [], values: [] }; };
const key = (rows) => rows.map((r) => JSON.stringify(r.map((v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v))));

/** Runs the learner's SQL on two databases, so typing the visible answer by hand is not enough. */
export async function judgeSql(mission, sql, scripts) {
  if (!sql.replace(/--[^\n]*/g, '').trim()) return { pass: false, checks: [{ name: 'Your query', ok: false, msg: 'Write a query first.' }] };
  let table = null;
  const checks = [];
  for (const [i, script] of scripts.entries()) {
    const mine = await openDb(script);
    const good = await openDb(script);
    try {
      let got;
      try { got = last(mine, sql); } catch (e) { return { pass: false, error: e.message, checks: [] }; }
      if (i === 0) table = got;
      const want = last(good, mission.solution);
      if (mission.verify) {
        const a = key(last(mine, mission.verify).values);
        const b = key(last(good, mission.verify).values);
        checks.push({ name: i ? 'It also works with other data' : 'The data is right afterwards', ok: a.join() === b.join(), msg: a.join() === b.join() ? '' : 'Too many, too few or wrong rows were changed. Check your WHERE.' });
        if (i === 0) table = last(mine, mission.verify);
        continue;
      }
      let a = key(got.values);
      let b = key(want.values);
      let msg = '';
      if (!got.columns.length) msg = 'Your query returns no rows.';
      else if (got.columns.length !== want.columns.length) msg = `Expected ${want.columns.length} column(s): ${want.columns.join(', ')}. You have ${got.columns.length}.`;
      else if (a.length !== b.length) msg = `Expected ${b.length} row(s), you have ${a.length}.`;
      else {
        const sameSet = [...a].sort().join('\n') === [...b].sort().join('\n');
        if (!sameSet) msg = 'The number of rows is right, but some values are different.';
        else if (mission.ordered && a.join('\n') !== b.join('\n')) msg = 'The rows are right, but the order is not.';
      }
      checks.push({ name: i ? 'It also works with other data' : 'The result is right', ok: !msg, msg: i && msg ? `With a second set of data: ${msg}` : msg });
    } finally {
      mine.close();
      good.close();
    }
  }
  return { pass: checks.every((c) => c.ok), checks, table };
}
