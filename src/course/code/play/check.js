// Are the pictures true? Compares what a "Play" screen claims with what real SQLite says. For the self-test and npm test.
import { cell, scriptOf } from './kinds.js';

/** db: an open sql.js database without tables. Returns '' or what is wrong. */
export function wrongSql(x, db) {
  db.run(scriptOf(x.tables));
  let got;
  try { got = db.exec(x.sql).at(-1) || { columns: [], values: [] }; } catch (e) { return x.refused ? '' : `${x.sql}: ${e.message}`; }
  if (x.refused) return `${x.sql} should be refused`;
  if (x.rows) {
    const want = x.rows.map((r) => got.columns.map((c) => cell(r[c])).join('|')).sort().join('\n');
    const have = got.values.map((r) => r.map(cell).join('|')).sort().join('\n');
    return got.values.length === x.rows.length && want === have ? '' : `${x.sql} gives\n${have}\nnot\n${want}`;
  }
  const have = [...(x.heads && got.columns.length ? [got.columns.join('|')] : []), ...got.values.map((r) => r.map(cell).join('|'))].join('\n');
  return have === x.out ? '' : `${x.sql} gives\n${have}\nnot\n${x.out}`;
}
