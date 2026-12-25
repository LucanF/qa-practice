// Runs the short form of Java (void main() with no class around it), with input, checks and "step by step".
import { runJava } from '../java/engine.js';
import { codeOnly, broken } from '../java/harness.js';
import { STEP_JAVA, instrument, story } from '../java/trace.js';

const J = String.raw;
const IMPORTS = 'import java.util.*; import java.util.function.*; import java.util.stream.*; import java.math.*; import java.time.*;';

// Same names as in java.lang.IO of Java 25. The engine has println, but not readln.
export const IO_JAVA = J`
class IO {
  static void println(Object o) { System.out.println(o); }
  static void println() { System.out.println(); }
  static void print(Object o) { System.out.print(o); }
  static String readln(String prompt) { System.out.print(prompt); return readln(); }
  static String readln() {
    java.io.ByteArrayOutputStream b = new java.io.ByteArrayOutputStream();
    try {
      int c = System.in.read();
      if (c < 0) { Lab.out("NEED"); throw new Error("no more input"); }
      while (c >= 0 && c != '\n') { b.write(c); c = System.in.read(); }
    } catch (java.io.IOException e) { throw new RuntimeException(e); }
    String s = new String(b.toByteArray(), java.nio.charset.StandardCharsets.UTF_8);
    Lab.out("TYPED", s);
    return s;
  }
}`;
export const LAB_JAVA = J`
import java.math.BigDecimal; import java.util.*;
class Lab {
  interface Thunk { Object get() throws Throwable; }
  static void out(String k, String... p) { System.out.print("\u0011" + k + "\u0012" + String.join("\u0012", p) + "\u0017"); }
  static boolean same(Object a, Object b) {
    if (a instanceof BigDecimal x && b instanceof BigDecimal y) return x.compareTo(y) == 0;
    if (a instanceof int[] x && b instanceof int[] y) return Arrays.equals(x, y);
    if (a instanceof Double x && b instanceof Double y) return Math.abs(x - y) < 1e-9;
    return Objects.equals(a, b);
  }
  static void check(String name, Object expected, Thunk t) {
    out("RUN", name);
    try {
      Object actual = t.get();
      if (same(expected, actual)) out("PASS", name); else out("FAIL", name, Step.show(expected), Step.show(actual));
    } catch (Throwable e) { out("FAIL", name, Step.show(expected), "an error: " + e); }
  }
  static void checkThrows(String name, Class<?> type, Thunk t) {
    out("RUN", name);
    try { Object a = t.get(); out("FAIL", name, type.getSimpleName(), Step.show(a)); }
    catch (Throwable e) { if (type.isInstance(e)) out("PASS", name); else out("FAIL", name, type.getSimpleName(), "" + e); }
  }
}`;

/** Puts the learner's code inside "class Main { }" without moving a single line. */
export function wrap(src, checks = '') {
  const clean = codeOnly(src);
  const test = checks ? ` void lab$checks() throws Throwable { ${checks.replace(/\n/g, ' ')} }` : '';
  if (/\bclass\s+Main\b/.test(clean)) {
    const end = src.lastIndexOf('}');
    return { file: `${IMPORTS} ${end < 0 ? src : `${src.slice(0, end)}\n${test}}`}`, call: /\bmain\s*\(\s*String/.test(clean) ? 'app.main(new String[0]);' : 'app.main();' };
  }
  const imports = [];
  const body = src.replace(/^[ \t]*import\s+[^;\n]+;/gm, (m) => { imports.push(m.trim()); return ''; });
  return { file: `${IMPORTS} ${imports.join(' ')} class Main { ${body}\n${test}}`, call: /\bmain\s*\(\s*String/.test(clean) ? 'app.main(new String[0]);' : 'app.main();' };
}

const MAIN = (call, checks) => `class LabMain { public static void main(String[] a) {
  Main app = new Main();
  try { ${call} } catch (Throwable e) {
    String m = String.valueOf(e.getMessage());
    if (!(e instanceof Error && (m.equals("no more input") || m.equals("too many steps")))) {
      Lab.out("THROW", String.valueOf(e));
      for (StackTraceElement s : e.getStackTrace()) if ("Main.java".equals(s.getFileName()) && s.getLineNumber() > 0) Lab.out("FRAME", s.getMethodName(), "" + s.getLineNumber());
    }
  }
  Lab.out("END");
  ${checks ? 'try { app.lab$checks(); } catch (Throwable e) { Lab.out("THROW", String.valueOf(e)); }' : ''}
} }`;

/** Splits the raw output into what a person sees and our own marked events. */
export function parse(stdout) {
  const events = [];
  let out = '';
  let over = false;
  let at = 0;
  const text = (s) => { if (s && !over) { out += s; events.push({ kind: 'PRINT', text: s }); } };
  while (at < stdout.length) {
    const i = stdout.indexOf('\u0011', at);
    if (i < 0) { text(stdout.slice(at)); break; }
    text(stdout.slice(at, i));
    const j = stdout.indexOf('\u0017', i);
    if (j < 0) break;
    const [kind, ...f] = stdout.slice(i + 1, j).split('\u0012');
    at = j + 1;
    if (kind === 'TYPED') text(`${f[0]}\n`);
    else { if (kind === 'END') over = true; events.push({ kind, f }); }
  }
  return { events, out };
}

const files = (file, call, checks) => [['Step.java', STEP_JAVA], ['Lab.java', LAB_JAVA], ['IO.java', IO_JAVA], ['Main.java', file], ['LabMain.java', MAIN(call, checks)]];
const feed = (input) => (input.length ? `${input.join('\n')}\n` : '');

/** The compiler's text as a list of { file, line, text }. */
export function messages(text) {
  const out = [];
  for (const l of text.split('\n')) {
    const m = l.match(/^(\w+)\.java:(\d+): ?(.*)/);
    if (m) out.push({ file: m[1], line: Number(m[2]), text: m[3] }); else if (out.length) out.at(-1).text += `\n${l}`;
  }
  return out;
}

/** What the compiler says about the learner's own lines: { error, line, mismatch }. */
export function compileProblem(text, code) {
  const lines = code.split('\n').length;
  const hits = messages(text);
  const own = hits.find((h) => h.file === 'Main' && h.line <= lines);
  if (own) return { error: `Main.java:${own.line}: error: ${own.text.trim()}`, line: own.line };
  // Only the lines after the learner's code complain: a brace is missing, or a name does not fit the checks.
  const last = hits.find((h) => h.file === 'Main');
  const plain = codeOnly(code);
  if ((plain.match(/}/g) || []).length > (plain.match(/{/g) || []).length) return { error: `Main.java:${lines}: error: class, interface, enum, or record expected`, line: lines };
  if (/reached end of file|illegal start|expected/.test(last?.text || text)) return { error: `Main.java:${lines}: error: reached end of file while parsing`, line: lines };
  const name = last?.text.match(/symbol:\s+(?:method|variable|class) (\w+)/)?.[1];
  return { mismatch: true, error: `Your code is correct Java, but ${name ? `the checks cannot find \`${name}\` with the right parameters` : 'something in it does not have the shape that the task asks for'}. Compare the names and the types with the task.`, line: null };
}

/**
 * Compiles and runs. input: the lines typed so far.
 * Returns { out, need, error, line, crash, crashLine, checks }.
 */
export async function run(code, { input = [], checks = '', compileOnly = false } = {}) {
  if (!/\bmain\s*\(/.test(codeOnly(code))) return { out: '', error: 'error: no main method found in Main.java', line: null, checks: [] };
  const w = wrap(code, compileOnly ? '' : checks);
  const r = await runJava(files(w.file, compileOnly ? '' : w.call, compileOnly ? '' : checks), 'LabMain', feed(input), 10000);
  if (r.compileError) return { out: '', checks: [], ...compileProblem(r.compileError, code) };
  const { events, out } = parse(r.stdout);
  const thrown = events.find((e) => e.kind === 'THROW');
  const frames = events.filter((e) => e.kind === 'FRAME');
  let crash = '';
  if (thrown) crash = `Exception in thread "main" ${thrown.f[0]}${frames.map((f) => `\n    at ${f.f[0]}(Main.java:${f.f[1]})`).join('')}`;
  else if (r.crash) crash = r.crash;
  return {
    out,
    need: events.some((e) => e.kind === 'NEED'),
    crash,
    slow: r.slow,
    crashLine: Number(frames[0]?.f[1]) || null,
    checks: events.filter((e) => e.kind === 'PASS' || e.kind === 'FAIL').map((e) => ({ name: e.f[0], ok: e.kind === 'PASS', want: e.f[1], got: e.f[2] })),
  };
}

const TRACED = ['PRINT', 'STOP', 'AT', 'ASK', 'EACH', 'IN', 'BACK'];
/** One run with reports. Resolves to a list of steps, or null when this program cannot be shown step by step. */
export async function trace(code, input = []) {
  const w = wrap(code);
  let file = null;
  try { file = instrument(w.file); } catch { return null; }
  if (!file) return null;
  const r = await runJava(files(file, w.call, ''), 'LabMain', feed(input));
  if (r.compileError) { if (import.meta.env.DEV) console.info('No step by step:', r.compileError, file); return null; }
  const { events } = parse(r.stdout);
  const steps = story(events.filter((e) => TRACED.includes(e.kind)), code);
  const thrown = events.find((e) => e.kind === 'THROW');
  if (steps.length && (thrown || r.crash)) steps.push({ ...steps.at(-1), printed: '', bad: true, line: Number(events.find((e) => e.kind === 'FRAME')?.f[1] || events.findLast((e) => e.kind === 'GO')?.f[0]) || steps.at(-1).line, say: `The program stops with an error: **${(thrown?.f[0] || r.crash).replace(/^java\.(lang|util)\./, '')}**` });
  return steps.length ? steps : null;
}

const norm = (s) => s.split('\n').map((l) => l.trimEnd()).join('\n').trim();

/**
 * task: { expected?, checks?, input?, cases?: [{ input, expected }], must?, mustNot? }.
 * Style rules come last, after the learner has seen what the code does.
 */
export async function judge(task, code) {
  const cases = task.cases || [{ input: task.input || [], expected: task.expected }];
  let first = null;
  const checks = [];
  for (const [i, c] of cases.entries()) {
    const r = await run(code, { input: c.input || [], checks: i === 0 ? task.checks || '' : '' });
    first ||= r;
    // The program itself is fine: show what it does, next to what the checks miss.
    if (r.mismatch) return { ...r, out: (await run(code, { input: c.input || [] })).out, pass: false, input: c.input };
    if (r.error || r.crash) return { ...r, pass: false, input: c.input };
    if (r.need) return { ...r, pass: false, input: c.input, checks: [{ name: 'Input', ok: false, msg: 'Your program asks for more input than this task gives it.' }] };
    if (c.expected !== undefined) checks.push({ name: cases.length > 1 ? `When you type ${c.input.join(', then ')}` : 'The output', ok: norm(r.out) === norm(c.expected), want: c.expected, got: r.out.trimEnd(), output: true });
    checks.push(...r.checks);
    if (checks.some((x) => !x.ok)) return { ...r, checks, pass: false, input: c.input };
  }
  const rule = broken(task, codeOnly(code));
  if (rule) checks.push({ name: 'One more thing', ok: false, msg: rule.msg, rule: true });
  return { ...first, checks, pass: checks.length > 0 && !rule };
}
