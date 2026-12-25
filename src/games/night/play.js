// Runs the player's Java for all nights of a level and turns the reports into frames for the screen.
import { codeOnly } from '../../course/java/harness.js';

/** Where things stand before the first move. */
export function startOf(rows) {
  const frame = { kind: 'start', tick: 0, gone: [], open: false, vars: [], line: null };
  rows.forEach((r, y) => [...r].forEach((c, x) => { const dir = '^>v<'.indexOf(c); if (dir >= 0) Object.assign(frame, { x, y, dir }); }));
  return frame;
}
export const bugsIn = (rows) => rows.join('').split('o').length - 1;

/** The size of a program: every statement, loop, if and own method counts as one. Comments and braces are free. */
export function sizeOf(code) {
  let s = codeOnly(code);
  for (let before; before !== s;) { before = s; s = s.replace(/\([^()]*\)/g, ' '); }
  const count = (re) => (s.match(re) || []).length;
  return count(/;/g) + count(/\b(if|for|while|switch)\b/g) + count(/\b(?!main\b|else\b|do\b|try\b)\w+\s*\{/g) - count(/\b(if|for|while|switch|finally|catch)\s*\{/g);
}

const ENDS = ['home', 'lost', 'bonk', 'locked', 'zap', 'alarm', 'nodoor', 'code', 'tired'];
const SAY = {
  lost: 'The program is over, but Silk is not at the door.',
  bonk: 'Silk walked into the wall. Ouch.',
  locked: 'That door is still locked. It needs `open(code)`.',
  zap: 'Zap! The laser was on.',
  alarm: 'Alarm! `grab()` where there is no bug. A tester calls that a false report.',
  nodoor: '`open` needs a locked door right in front of Silk.',
  tired: 'Morning came, and Silk was still walking. Does your loop ever end?',
  long: 'The loop goes round and round, but Silk does nothing in it.',
};

/** events: what parse() in run.js gives. Resolves nothing, changes nothing: easy to test. */
export function framesOf(events, nights, ask = () => '') {
  const out = [];
  let night;
  let now;
  let line = null;
  let vars = [];
  let code = '';
  const add = (more) => { now = { ...now, say: undefined, answer: undefined, question: undefined, line, vars, ...more }; night.frames.push(now); };
  const seen = (names, values) => { vars = (names ? names.split(',') : []).map((name, i) => ({ name, value: values[i] })).filter((v) => v.name !== 'this'); };
  const fail = (why, say) => { night.end = why; night.say = say; if (now.kind !== why) add({ kind: why }); };
  for (const { kind, f, text } of events) {
    if (kind === 'NIGHT') {
      now = startOf(nights[f[0]]);
      night = { frames: [now], end: null, bugs: bugsIn(nights[f[0]]), caught: 0 };
      out.push(night);
      line = null; vars = [];
    } else if (kind === 'GO') line = Number(f[0]);
    else if (kind === 'AT' || kind === 'EACH') { line = Number(f[0]); seen(f[2], f.slice(3)); if (vars.length) now.vars = vars; }
    else if (kind === 'IN') { line = Number(f[0]); vars = []; }
    else if (kind === 'ASK') { line = Number(f[0]); seen(f[3], f.slice(4)); add({ kind: 'ask', answer: f[2], question: ask(line) }); }
    else if (kind === 'PRINT') { if (text.trim()) add({ kind: 'say', say: text.trim() }); }
    else if (kind === 'CODE') [code] = f;
    else if (kind === 'LONG') fail('tired', SAY.long);
    else if (kind === 'THROW') fail('crash', `Your program stopped with an error: \`${f[0].replace(/^java\.(lang|util)\./, '')}\``);
    else if (kind === 'FRAME') now.line = Number(f[0]);
    else if (kind === 'SILK') {
      const [what, x, y, dir, tick] = f;
      const next = { kind: what, x: Number(x), y: Number(y), dir: Number(dir), tick: Number(tick) };
      if (what === 'grab') { night.caught++; next.gone = [...now.gone, `${x},${y}`]; }
      if (what === 'open') next.open = true;
      add(next);
      if (ENDS.includes(what)) { night.end = what; night.say = what === 'code' ? `Wrong code. You sent ${code}, but Silk's list says ${night.bugs}.` : SAY[what]; }
    }
  }
  return out;
}

/** Stars: every night survived, every bug caught, and a short program. */
export function score(level, nights, size) {
  const home = nights.length === level.nights.length && nights.every((n) => n.end === 'home');
  return { home, bugs: home && nights.every((n) => n.caught === n.bugs), short: home && size <= level.par };
}

export async function play(level, code) {
  const [{ wrap, parse, compileProblem, LAB_JAVA, IO_JAVA }, { STEP_JAVA, instrument, question }, { runJava }, { SILK_JAVA, nightMain }] = await Promise.all([import('../../course/code/run.js'), import('../../course/java/trace.js'), import('../../course/java/engine.js'), import('./silk.js')]);
  if (!/\bmain\s*\(/.test(codeOnly(code))) return { error: 'error: no main method found in Main.java', line: null };
  const w = wrap(code);
  const file = w.file.replace(/\bclass\s+Main\b/, (m) => `${m} extends Silk`);
  const go = (main) => runJava([['Step.java', STEP_JAVA], ['Lab.java', LAB_JAVA], ['IO.java', IO_JAVA], ['Silk.java', SILK_JAVA], ['Main.java', main], ['LabMain.java', nightMain(w.call, level.nights, level.routes)]], 'LabMain', '', 10000);
  // First with reports for every line. Whatever that version cannot do, the plain program can.
  let shown = null;
  try { shown = instrument(file); } catch { /* the compiler explains it better */ }
  let r = shown ? await go(shown) : null;
  if (!r || r.compileError) r = await go(file);
  if (r.compileError) return compileProblem(r.compileError, code);
  const lines = code.split('\n');
  const nights = framesOf(parse(r.stdout).events, level.nights, (n) => question(lines[n - 1] || ''));
  if (r.crash && !nights.at(-1)?.end) return { error: r.crash, line: null };
  const size = sizeOf(code);
  return { code, nights, size, stars: score(level, nights, size) };
}
