// "Step by step": adds small reports to the learner's Java, so that one run tells the whole story.
// The original program always compiles first. If the version with reports does not, the player hides the feature.
import { parser } from '@lezer/java';

/** Java side: writes one event per step. Values are turned into text at once, so later changes cannot rewrite history. */
export const STEP_JAVA = String.raw`
import java.util.*;
class Step {
  interface Shown { String lab$show(); }
  static int left = 400; static int depth = 0; static int inside = 0;
  static final IdentityHashMap<Object, Integer> ids = new IdentityHashMap<>();
  static final Map<String, Integer> counts = new HashMap<>();
  static void ev(String k, int line, String... p) {
    if (left-- <= 0) { if (left == -1) Lab.out("STOP"); throw new Error("too many steps"); }
    String[] all = new String[p.length + 2]; all[0] = "" + line; all[1] = "" + depth;
    System.arraycopy(p, 0, all, 2, p.length); Lab.out(k, all);
  }
  static String[] vals(String names, Object[] v) { String[] r = new String[v.length + 1]; r[0] = names; for (int i = 0; i < v.length; i++) r[i + 1] = show(v[i]); return r; }
  static void at(int line, String names, Object... v) { ev("AT", line, vals(names, v)); }
  static void each(int line, String names, Object... v) { ev("EACH", line, vals(names, v)); }
  static void in(int line, String names, Object... v) { depth++; ev("IN", line, vals(names, v)); }
  static void out() { depth--; }
  static void go(int line) { if (left > 0) Lab.out("GO", "" + line); }
  static boolean ask(int line, boolean yes, String names, Object... v) { String[] a = vals(names, v); String[] b = new String[a.length + 1]; b[0] = yes ? "yes" : "no"; System.arraycopy(a, 0, b, 1, a.length); ev("ASK", line, b); return yes; }
  static <V> V back(int line, V v) { ev("BACK", line, show(v)); return v; }
  static String show(Object o) {
    if (o == null) return "null";
    if (o instanceof String s) return "\"" + s + "\"";
    if (o instanceof Character c) return "'" + c + "'";
    if (o instanceof int[] a) return Arrays.toString(a);
    if (o instanceof double[] a) return Arrays.toString(a);
    if (o instanceof boolean[] a) return Arrays.toString(a);
    if (o instanceof char[] a) return Arrays.toString(a);
    if (o instanceof long[] a) return Arrays.toString(a);
    if (o instanceof Object[] a) { StringBuilder b = new StringBuilder("["); for (int i = 0; i < a.length; i++) b.append(i > 0 ? ", " : "").append(show(a[i])); return b.append("]").toString(); }
    if (o instanceof List<?> l) { StringBuilder b = new StringBuilder("["); int i = 0; for (Object x : l) b.append(i++ > 0 ? ", " : "").append(show(x)); return b.append("]").toString(); }
    if (o instanceof Map<?, ?> m) { StringBuilder b = new StringBuilder("{"); int i = 0; for (Map.Entry<?, ?> x : m.entrySet()) b.append(i++ > 0 ? ", " : "").append(show(x.getKey())).append(": ").append(show(x.getValue())); return b.append("}").toString(); }
    if (o instanceof Shown s) { if (inside > 1) return "…"; inside++; try { return s.lab$show(); } finally { inside--; } }
    return String.valueOf(o);
  }
  static String object(Object me, String type, String names, Object... v) {
    Integer id = ids.get(me);
    if (id == null) { id = counts.merge(type, 1, Integer::sum); ids.put(me, id); }
    String[] n = names.isEmpty() ? new String[0] : names.split(",");
    StringBuilder b = new StringBuilder(type + " #" + id + " {");
    for (int i = 0; i < n.length; i++) b.append(i > 0 ? ", " : "").append(n[i]).append(" = ").append(show(v[i]));
    return b.append("}").toString();
  }
}`;

const kids = (n) => { const out = []; for (let c = n.firstChild; c; c = c.nextSibling) out.push(c); return out; };
const kid = (n, ...names) => kids(n).find((c) => names.includes(c.name));
const PRIMITIVE = { boolean: 'false', char: "' '" };

/** src: a complete Java file whose outer class is Main. Line numbers stay the same. */
export function instrument(src) {
  const text = (n) => src.slice(n.from, n.to);
  const lineAt = (pos) => { let l = 1; for (let i = 0; i < pos; i++) if (src.charCodeAt(i) === 10) l++; return l; };
  const inserts = [];
  const put = (pos, str) => inserts.push({ pos, str, n: inserts.length });
  const list = (scope) => `${JSON.stringify(scope.join(','))}${scope.map((v) => `, ${v}`).join('')}`;
  const firstSet = new Map(); // variables declared without a value: they show up after their first assignment

  const names = (decl) => kids(decl).filter((c) => c.name === 'VariableDeclarator').map((c) => text(kid(c, 'Definition')));
  const known = (scope, pos) => scope.filter((v) => !firstSet.has(v.key) || firstSet.get(v.key) <= pos).map((v) => v.name);

  function condition(expr, scope) {
    const t = text(expr);
    if (/\binstanceof\b/.test(t) || t.trim() === 'true') return;
    put(expr.from, `Step.ask(${lineAt(expr.from)}, (`);
    put(expr.to, `), ${list(known(scope, expr.from))})`);
  }
  const inParens = (n) => kids(n).find((c) => c.name !== '(' && c.name !== ')');

  /** The body of an if or a loop. Without braces it gets some, so that a report fits in. */
  function body(n, scope, before = '') {
    if (n.name === 'Block') { if (before) put(n.from + 1, before); block(n, scope); return; }
    if (n.name === 'IfStatement' || /^(For|EnhancedFor|While|Do|Switch|Try)Statement$/.test(n.name)) { put(n.from, `{${before} `); statement(n, scope); put(n.to, ' }'); return; }
    put(n.from, `{${before} `);
    statement(n, scope);
    put(n.to, ' }');
  }
  function block(n, scope) {
    const mine = [...scope];
    for (const c of kids(n)) statement(c, mine);
  }
  function setsIn(n, scope) {
    n.cursor().iterate((x) => {
      if (x.name !== 'AssignmentExpression') return;
      const left = x.node.firstChild;
      if (left?.name !== 'Identifier') return;
      const v = scope.findLast((s) => s.name === text(left));
      if (v && firstSet.get(v.key) === Infinity) firstSet.set(v.key, x.to);
    });
  }
  function statement(n, scope) {
    switch (n.name) {
      case 'LocalVariableDeclaration': {
        put(n.from, `Step.go(${lineAt(n.from)}); `);
        const prim = kid(n, 'PrimitiveType');
        for (const d of kids(n).filter((c) => c.name === 'VariableDeclarator')) {
          const v = { name: text(kid(d, 'Definition')), key: `${d.from}` };
          if (!kid(d, 'AssignOp')) { firstSet.set(v.key, Infinity); put(d.to, ` = ${prim ? PRIMITIVE[text(prim)] || '0' : 'null'}`); }
          scope.push(v);
        }
        if (names(n).some((x) => known(scope, n.to).includes(x))) put(n.to, ` Step.at(${lineAt(n.from)}, ${list(known(scope, n.to))});`);
        break;
      }
      case 'ExpressionStatement':
        put(n.from, `Step.go(${lineAt(n.from)}); `);
        setsIn(n, scope);
        put(n.to, ` Step.at(${lineAt(n.from)}, ${list(known(scope, n.to))});`);
        break;
      case 'ReturnStatement': {
        put(n.from, `Step.go(${lineAt(n.from)}); `);
        const value = kids(n).find((c) => c.name !== 'return' && c.name !== ';');
        if (value && value.name !== 'LambdaExpression') { put(value.from, `Step.back(${lineAt(n.from)}, `); put(value.to, ')'); }
        break;
      }
      case 'IfStatement': {
        condition(inParens(kid(n, 'ParenthesizedExpression')), scope);
        for (const c of kids(n)) if (!['if', 'else', 'ParenthesizedExpression'].includes(c.name)) { if (c.name === 'IfStatement') statement(c, scope); else body(c, scope); }
        break;
      }
      case 'WhileStatement':
        condition(inParens(kid(n, 'ParenthesizedExpression')), scope);
        body(n.lastChild, scope);
        break;
      case 'DoStatement':
        for (const c of kids(n)) if (!['do', 'while', 'ParenthesizedExpression', ';'].includes(c.name)) body(c, scope);
        condition(inParens(kid(n, 'ParenthesizedExpression')), scope);
        break;
      case 'ForStatement': {
        const mine = [...scope];
        const parts = kids(kid(n, 'ForSpec'));
        const init = kid(kid(n, 'ForSpec'), 'LocalVariableDeclaration');
        if (init) for (const d of kids(init).filter((c) => c.name === 'VariableDeclarator')) mine.push({ name: text(kid(d, 'Definition')), key: `${d.from}` });
        const at = parts.findIndex((c) => c.name === (init ? 'LocalVariableDeclaration' : ';'));
        const test = parts[at + 1];
        if (test && test.name !== ';' && test.name !== ')') condition(test, mine);
        body(n.lastChild, mine);
        break;
      }
      case 'EnhancedForStatement': {
        const v = { name: text(kid(kid(n, 'ForSpec'), 'Definition')), key: `${n.from}` };
        const mine = [...scope, v];
        body(n.lastChild, mine, ` Step.each(${lineAt(n.from)}, ${list([v.name, ...known(scope, n.from).filter((x) => x !== v.name)])});`);
        break;
      }
      case 'Block': block(n, scope); break;
      case 'LabeledStatement': statement(n.lastChild, scope); break;
      case 'TryStatement':
        for (const c of kids(n)) {
          if (c.name === 'Block') block(c, scope);
          if (c.name === 'CatchClause') block(kid(c, 'Block'), [...scope, { name: text(kid(kid(c, 'CatchFormalParameter'), 'Definition')), key: `${c.from}` }]);
          if (c.name === 'FinallyClause') block(kid(c, 'Block'), scope);
        }
        break;
      case 'SwitchStatement': case 'SwitchExpression': {
        const mine = [...scope];
        for (const c of kids(kid(n, 'SwitchBlock'))) {
          if (c.name === 'ExpressionStatement' || /^(If|For|While)Statement$/.test(c.name)) statement(c, mine);
          if (c.name === 'SwitchRule') { const last = c.lastChild; if (last.name === 'Block') block(last, mine); else if (n.name === 'SwitchStatement' && last.name === 'ExpressionStatement') body(last, mine); }
        }
        break;
      }
      default:
    }
  }
  function method(n, scope, inClass) {
    const b = kid(n, 'Block', 'ConstructorBody');
    if (!b) return;
    if (b.name === 'ConstructorBody' && kid(b, 'ExplicitConstructorInvocation')) return;
    const params = [];
    kid(n, 'FormalParameters')?.cursor().iterate((x) => { if (x.name === 'Definition') params.push({ name: src.slice(x.from, x.to), key: `${x.from}` }); });
    const isStatic = /\bstatic\b/.test(text(kid(n, 'Modifiers') || { from: 0, to: 0 }));
    const mine = isStatic ? params : [...params, ...(inClass ? [{ name: 'this', key: 'this' }] : scope)];
    const name = text(kid(n, 'Definition'));
    put(b.from + 1, ` Step.in(${lineAt(n.from)}, ${JSON.stringify([`${name}()`, ...params.map((p) => p.name)].join(','))}, ""${params.map((p) => `, ${p.name}`).join('')}); try {`);
    block(b, mine);
    put(b.to - 1, ' } finally { Step.out(); } ');
  }
  function type(n, isMain) {
    const inner = kid(n, 'ClassBody', 'RecordBody');
    if (!inner) return;
    const parts = kids(inner);
    const fields = parts.filter((c) => c.name === 'FieldDeclaration');
    const own = fields.filter((f) => !/\bstatic\b/.test(text(kid(f, 'Modifiers') || { from: 0, to: 0 }))).flatMap(names);
    const scope = isMain ? own.map((name) => ({ name, key: `f-${name}` })) : [];
    for (const c of parts) {
      if (c.name === 'MethodDeclaration' || c.name === 'ConstructorDeclaration') method(c, scope, !isMain);
      if (c.name === 'ClassDeclaration' || c.name === 'RecordDeclaration') type(c, false);
    }
    if (n.name === 'ClassDeclaration' && !isMain) {
      const shown = kid(n, 'SuperInterfaces');
      if (shown) put(shown.to, ', Step.Shown'); else put(inner.from, ' implements Step.Shown ');
      put(inner.to - 1, ` public String lab$show() { return Step.object(this, ${JSON.stringify(text(kid(n, 'Definition')))}, ${list(own)}); } `);
    }
  }
  const top = kids(parser.parse(src).topNode).find((c) => c.name === 'ClassDeclaration' && text(kid(c, 'Definition')) === 'Main');
  if (!top) return null;
  type(top, true);
  inserts.sort((a, b) => b.pos - a.pos || b.n - a.n);
  let out = src;
  for (const { pos, str } of inserts) out = out.slice(0, pos) + str + out.slice(pos);
  return out;
}

/** The text between the brackets that open at `from`. */
function between(s, from) {
  let deep = 0;
  for (let i = from; i < s.length; i++) {
    if (s[i] === '(') deep++;
    if (s[i] === ')' && --deep === 0) return s.slice(from + 1, i);
  }
  return '';
}
/** The condition inside if, while or for. */
export function question(line) {
  const m = line.match(/\b(if|while|for)\s*\(/);
  if (!m) return '';
  const inner = between(line, m.index + m[0].length - 1);
  return m[1] === 'for' ? inner.split(';')[1]?.trim() : inner;
}
const same = (a, b) => a && b && a.depth === b.depth && a.fn === b.fn;

/** Turns the raw events into steps with a sentence that a beginner can read. */
export function story(events, code) {
  const lines = code.split('\n');
  const steps = [];
  const stack = [];
  let prints = '';
  for (const e of events) {
    if (e.kind === 'PRINT') { prints += e.text; const last = steps.at(-1); if (last) last.after = true; continue; }
    if (e.kind === 'STOP') { steps.push({ line: steps.at(-1)?.line || 1, vars: steps.at(-1)?.vars || [], fn: steps.at(-1)?.fn, depth: 1, say: 'Stopped here: this program takes more than 400 steps. Is there a loop that never ends?', printed: prints }); prints = ''; break; }
    const [line, depth, ...f] = e.f;
    const d = Number(depth);
    const step = { line: Number(line), depth: d, printed: prints };
    prints = '';
    let answer;
    if (e.kind === 'ASK') answer = f.shift();
    if (e.kind === 'BACK') {
      step.fn = stack[d];
      step.vars = steps.findLast((s) => s.depth === d && s.fn === step.fn)?.vars.map((v) => ({ ...v, now: false })) || [];
      step.say = `\`${stack[d] || 'The method'}\` gives back **${f[0]}**.`;
      steps.push(step);
      continue;
    }
    const nameList = f[0] ? f[0].split(',') : [];
    let values = f.slice(1);
    if (e.kind === 'IN') {
      stack[d] = nameList.shift();
      stack.length = d + 1;
      values = values.slice(1);
      step.vars = nameList.map((n, i) => ({ name: n, value: values[i], now: true }));
      step.fn = stack[d];
      step.say = nameList.length ? `Go into \`${stack[d]}\` with ${step.vars.map((v) => `**${v.name} = ${v.value}**`).join(', ')}.` : `Go into \`${stack[d]}\`.`;
      steps.push(step);
      continue;
    }
    step.fn = stack[d];
    const before = steps.findLast((s) => same(s, step));
    step.vars = nameList.map((n, i) => { const old = before?.vars.find((v) => v.name === n); return { name: n, value: values[i], old: old?.value, now: !old || old.value !== values[i] }; });
    const news = step.vars.filter((v) => v.now && !(v.name === 'this' && v.old === undefined));
    const changes = news.map((v) => (v.old === undefined ? `\`${v.name}\` is now **${v.value}**` : `\`${v.name}\` changes from ${v.old} to **${v.value}**`)).join(', and ');
    if (e.kind === 'ASK') {
      const cond = question(lines[step.line - 1] || '');
      step.say = `${changes ? `${changes}. ` : ''}Is \`${cond || 'this'}\` true? **${answer === 'yes' ? 'Yes' : 'No'}**.`;
      step.answer = answer;
    } else if (e.kind === 'EACH') step.say = `Take the next item: \`${step.vars[0].name}\` is **${step.vars[0].value}**.`;
    else if (step.printed) step.say = `Print this line${changes ? `. ${changes}` : ''}.`;
    else step.say = changes ? `${changes}.` : 'This line runs. No variable changes.';
    step.say = step.say[0].toUpperCase() + step.say.slice(1);
    steps.push(step);
  }
  if (prints && steps.length) steps.at(-1).printed += prints;
  return steps;
}
