// Turns a mission + the learner's code into Java files, runs them and reads the results back.
import { runJava } from './engine.js';
import { LAB, expandImports, shimsFor } from './shims.js';

const stripComments = (s) => s.replace(/"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (m) => (m[0] === '/' ? ' ' : m));
export const codeOnly = (s) => stripComments(s).replace(/"(?:\\.|[^"\\\n])*"/g, '""');

export function fileName(src, fallback = 'Code.java') {
  const m = codeOnly(src).match(/public\s+(?:(?:final|abstract|sealed)\s+)*(?:class|interface|enum|record|@interface)\s+(\w+)/);
  return m ? `${m[1]}.java` : fallback;
}

/** Finds @Test and @ParameterizedTest methods and expands them to plain calls (TeaVM has no full reflection). */
export function findTests(src) {
  const code = stripComments(src);
  const classes = [...code.matchAll(/\bclass\s+(\w+)/g)];
  const methods = [...code.matchAll(/((?:@\w+(?:\s*\((?:[^()"]|"(?:\\.|[^"\\])*")*\))?\s*)+)((?:public|private|protected|static|final)\s+)*void\s+(\w+)\s*\(([^)]*)\)/g)].map((m) => ({
    ann: m[1],
    mods: m[0].slice(m[1].length).split('void')[0],
    name: m[3],
    params: m[4].split(',').map((p) => p.trim().replace(/^final\s+/, '')).filter(Boolean).map((p) => p.split(/\s+/)[0]),
    cls: classes.filter((c) => c.index < m.index).at(-1)?.[1],
  }));
  const has = (m, a) => new RegExp(`@${a}\\b`).test(m.ann);
  const tests = [];
  const problems = [];
  for (const m of methods) {
    if (has(m, 'Disabled') || !(has(m, 'Test') || has(m, 'ParameterizedTest'))) continue;
    if (/private/.test(m.mods)) problems.push(`${m.name}() is private. JUnit cannot run private tests.`);
    const base = { cls: m.cls, name: m.name, before: methods.filter((x) => x.cls === m.cls && has(x, 'BeforeEach')).map((x) => x.name), after: methods.filter((x) => x.cls === m.cls && has(x, 'AfterEach')).map((x) => x.name) };
    if (has(m, 'Test')) {
      if (m.params.length) problems.push(`${m.name}() has parameters. Use @ParameterizedTest instead of @Test.`);
      tests.push({ ...base, label: `${m.name}()`, args: '' });
      continue;
    }
    const strings = [...m.ann.matchAll(/"((?:\\.|[^"\\])*)"/g)].map((x) => x[1]);
    let rows = [];
    if (has(m, 'CsvSource')) rows = strings.map((s) => (s.match(/'[^']*'|[^,]+|(?<=,)(?=,|$)|^(?=,)/g) || []).map((v) => v.trim()));
    else if (/strings\s*=/.test(m.ann)) rows = strings.map((s) => [`'${s}'`]);
    else rows = (m.ann.match(/(?:ints|longs|doubles)\s*=\s*\{?([^})]*)/)?.[1] || '').split(',').map((v) => [v.trim().replace(/[lLdD]$/, '').replace(/_/g, '')]).filter(([v]) => v);
    if (!rows.length) problems.push(`${m.name}() has no data. Add @CsvSource({...}) or @ValueSource(...).`);
    for (const row of rows) {
      if (row.length !== m.params.length) { problems.push(`${m.name}() takes ${m.params.length} parameters but a row has ${row.length}: ${row.join(', ')}`); continue; }
      const args = row.map((v, i) => {
        const quoted = /^'.*'$/.test(v);
        const text = quoted ? v.slice(1, -1) : v;
        const lit = `"${text}"`;
        const t = m.params[i];
        if (t === 'String') return text === '' && !quoted ? 'null' : lit;
        if (t === 'int' || t === 'Integer') return `Integer.parseInt(${lit})`;
        if (t === 'long' || t === 'Long') return `Long.parseLong(${lit})`;
        if (t === 'double' || t === 'Double') return `Double.parseDouble(${lit})`;
        if (t === 'boolean' || t === 'Boolean') return `Boolean.parseBoolean(${lit})`;
        if (t === 'BigDecimal') return `new java.math.BigDecimal(${lit})`;
        return `${t}.valueOf(${lit})`;
      });
      tests.push({ ...base, label: `${m.name}(${row.join(', ')})`, args: args.join(', ') });
    }
  }
  return { tests, problems };
}

const q = (s) => JSON.stringify(s).replace(/\$/g, '$');

function testRunner(tests, bugs, setup = '') {
  const body = tests.map((t, i) => `  static void t${i}() throws Throwable { ${setup} ${t.cls} x = new ${t.cls}(); ${t.before.map((b) => `x.${b}(); `).join('')}try { x.${t.name}(${t.args}); } finally { ${t.after.map((b) => `x.${b}(); `).join('')}} }`).join('\n');
  const calls = tests.map((t, i) => `      one(bug, ${q(t.label)}, () -> { t${i}(); return null; });`).join('\n');
  return `class LabMain {
${body}
  static void one(int bug, String name, Lab.Thunk t) {
    Lab.out("RUN", name);
    try { t.get(); Lab.out("T", "" + bug, name, "ok"); } catch (Throwable e) { Lab.out("T", "" + bug, name, "bad", e instanceof AssertionError ? e.getMessage() : String.valueOf(e)); }
  }
  public static void main(String[] a) {
    for (int bug = 0; bug <= ${bugs}; bug++) { Lab.bug = bug; Lab.out("BUG", "" + bug); ${setup}
${calls}
    }
  }
}`;
}

const MAIN = (target, extra = '') => `import java.util.*; import java.math.*; import java.time.*; import java.util.stream.*;
class LabMain { public static void main(String[] args) {
  try { ${target} } catch (Throwable e) { Lab.out("THROW", String.valueOf(e)); for (StackTraceElement s : e.getStackTrace()) if (s.getLineNumber() > 0 && s.getFileName() != null && !s.getFileName().startsWith("Lab") && !s.getFileName().equals("Fiber.java")) Lab.out("AT", s.getMethodName() + " (" + s.getFileName() + ":" + s.getLineNumber() + ")"); }
} ${extra} }`;

function parse(stdout) {
  const events = [];
  const printed = [];
  for (const line of stdout.split('\n')) {
    const i = line.indexOf('\u0011');
    if (i < 0) { printed.push(line); continue; }
    if (i > 0) printed.push(line.slice(0, i));
    const [kind, ...f] = line.slice(i + 1).replace(/\u0013/g, '\n').split('\u0012');
    events.push({ kind, f });
  }
  return { events, printed: printed.join('\n').replace(/\n+$/, '') };
}
const norm = (s) => s.split('\n').map((l) => l.trimEnd()).join('\n').trim();

async function run(mission, code) {
  const user = [fileName(code, mission.kind === 'output' || mission.kind === 'free' ? 'Main.java' : 'Code.java'), code];
  const files = [...shimsFor(code + (mission.sut || '') + (mission.support || '')), ['Lab.java', LAB], user];
  if (mission.support) files.push(['LabSupport.java', mission.support]);
  let found = null;

  if (mission.kind === 'tests') {
    found = findTests(code);
    if (found.problems.length) return { pass: false, console: '', checks: found.problems.map((p) => ({ name: 'JUnit rule', ok: false, msg: p })) };
    if (!found.tests.length) return { pass: false, console: '', checks: [{ name: 'JUnit found your tests', ok: false, msg: 'No @Test methods yet. Write one.' }] };
    files.push(['LabSut.java', mission.sut], ['LabMain.java', testRunner(found.tests, mission.mutants.length, mission.setup)]);
  } else if (mission.kind === 'code') {
    files.push(['LabMain.java', MAIN('checks();', `static void checks() throws Throwable {\n${mission.checks}\n}`)]);
  } else {
    files.push(['LabMain.java', MAIN('Main.main(new String[0]);')]);
  }

  const r = await runJava(files.map(([n, s]) => [n, expandImports(s)]), 'LabMain', mission.input || '');
  if (r.compileError) {
    // Errors in our own files mean the learner's class or method does not have the shape the checks need.
    const lines = r.compileError.split('\n');
    const own = lines.some((l) => l.startsWith(`${user[0]}:`));
    const text = own ? r.compileError : `Your code compiles, but the checks could not use it. Compare the class, method and parameter names with the task.\n\n${r.compileError.replace(/Lab\w+\.java:\d+: /g, '')}`;
    return { pass: false, console: '', error: text, line: Number(r.compileError.match(new RegExp(`${user[0].replace('.', '\\.')}:(\\d+)`))?.[1]) || null, checks: [] };
  }
  const { events, printed } = parse(r.stdout);
  const thrown = events.find((e) => e.kind === 'THROW');
  const trace = events.filter((e) => e.kind === 'AT').map((e) => `    at ${e.f[0]}`);
  const crash = thrown ? `Exception in thread "main" ${thrown.f[0]}\n${trace.join('\n')}` : r.crash;

  if (mission.kind === 'output') {
    const ok = !crash && norm(printed) === norm(mission.expected);
    return { pass: ok, console: printed, error: crash, checks: [{ name: 'The output matches', ok, msg: ok ? '' : 'Compare your output with the expected output below.' }], expected: mission.expected };
  }
  if (mission.kind === 'free') return { pass: !crash, console: printed, error: crash, checks: [] };

  if (mission.kind === 'code') {
    const checks = events.filter((e) => e.kind === 'PASS' || e.kind === 'FAIL').map((e) => ({ name: e.f[0], ok: e.kind === 'PASS', msg: e.f[1] || '' }));
    if (crash) checks.push({ name: events.filter((e) => e.kind === 'RUN').at(-1)?.f[0] || 'Run', ok: false, msg: crash });
    return { pass: checks.length > 0 && checks.every((c) => c.ok), console: printed, checks };
  }

  // kind: tests. The learner's tests must pass on the good code and catch every planted bug.
  const rows = events.filter((e) => e.kind === 'T').map((e) => ({ bug: Number(e.f[0]), name: e.f[1], ok: e.f[2] === 'ok', msg: e.f[3] || '' }));
  const lastBug = Number(events.filter((e) => e.kind === 'BUG').at(-1)?.f[0] || 0);
  const checks = rows.filter((x) => x.bug === 0).map((x) => ({ name: x.name, ok: x.ok, msg: x.msg }));
  if (crash && lastBug === 0) checks.push({ name: events.filter((e) => e.kind === 'RUN').at(-1)?.f[0] || 'Run', ok: false, msg: crash });
  const healthy = checks.length > 0 && checks.every((c) => c.ok);
  const bugs = mission.mutants.map((name, i) => {
    const by = rows.find((x) => x.bug === i + 1 && !x.ok);
    const caught = healthy && Boolean(by || (crash && lastBug === i + 1));
    return { name, caught, by: by?.name };
  });
  return { pass: healthy && bugs.every((b) => b.caught), healthy, console: '', checks, bugs, runs: rows };
}

/** Style rules are checked last, so the learner first sees what the code really does. */
export function broken(rules, src) {
  return [...(rules.must || []).filter((r) => !r.re.test(src)), ...(rules.mustNot || []).filter((r) => r.re.test(src))][0];
}

/** Result: { pass, console, error?, line?, checks: [{ name, ok, msg }], bugs?, runs? }. runs: every test on every version, { bug, name, ok, msg }. */
export async function judge(mission, code) {
  const result = await run(mission, code);
  const rule = result.pass && broken(mission, codeOnly(code));
  return rule ? { ...result, pass: false, checks: [...result.checks, { name: 'Rule of this mission', ok: false, msg: rule.msg }] } : result;
}
