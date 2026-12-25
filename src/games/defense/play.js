// Runs the player's tests on every release of a level: lanes on a road, tests as gates.
import { findTests } from '../../course/java/harness.js';

// On the first line of the player's file, so that all line numbers stay true.
export const IMPORTS = 'import java.util.*; import org.junit.jupiter.api.*; import org.junit.jupiter.params.*; import org.junit.jupiter.params.provider.*; import static org.junit.jupiter.api.Assertions.*; ';

export const gatesIn = (code) => { try { return findTests(code).tests.map((t) => t.label); } catch { return []; } };
/** Which release walks in which lane: 0 is the good one. */
export const lanesOf = (level) => { const all = level.bugs.map((_, i) => i + 1); all.splice(level.good, 0, 0); return all; };

/** runs: what judge() says about every test on every release. */
export function outcome(level, gates, runs) {
  const lanes = lanesOf(level).map((bug) => {
    const mine = runs.filter((r) => r.bug === bug);
    const stop = mine.findIndex((r) => !r.ok);
    return { bug, stop: stop < 0 ? null : stop, msg: mine[stop]?.msg || '' };
  });
  const good = lanes.find((l) => !l.bug);
  const falseAlarm = good.stop !== null;
  const escaped = lanes.filter((l) => l.bug && l.stop === null).map((l) => l.bug);
  const solved = !falseAlarm && !escaped.length;
  // Which releases does each gate notice, also those that were stopped before?
  const useful = gates.map((_, g) => lanes.filter((l) => l.bug && runs.filter((r) => r.bug === l.bug)[g]?.ok === false).length);
  return { gates, lanes, falseAlarm, escaped, solved, useful, short: solved && gates.length <= level.par };
}

export async function play(level, code) {
  const { judge } = await import('../../course/java/harness.js');
  const r = await judge({ kind: 'tests', sut: level.sut, mutants: level.bugs.map((b) => b.name) }, IMPORTS + code);
  if (r.error) return { error: r.error, line: r.line };
  if (!r.runs) return { error: r.checks[0]?.msg || 'The tests did not run.' };
  if (!r.runs.length) return { error: r.checks[0]?.msg || 'The tests did not run.' };
  return outcome(level, gatesIn(code), r.runs);
}
