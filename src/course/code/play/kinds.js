// The rules of the small games in the "Play" step. No React here, so the tests can play every screen.
// Two families:
//   run:  the learner builds an answer, presses the button, watches it happen beat by beat, and then gets a verdict.
//   tap:  every tap is judged at once, and the screen moves on when it is right.

const lines = (text) => (text ? text.split('\n') : []);

/** Which card stands on something that is not above it? -1 when the order works. */
const tooEarly = (s, v) => v.findIndex((k, i) => (s.cards[k].needs || []).some((n) => !v.slice(0, i).includes(n)));
export const printedBy = (s, v) => v.map((k) => s.cards[k].out).filter((x) => x !== undefined);
export const fill = (s, v) => s.code.replace(/\{(\d)\}/g, (_, n) => s.knobs[n][v[n]]);
/** What this setting prints. A text that starts with "!" means: Java refuses, for this reason. */
export const outputOf = (s, v) => s.outputs[v.join('')];

/** The expression after n taps, as a list of tokens. */
export function folded(s, n) {
  let t = s.tokens;
  for (const { hit, gives } of s.steps.slice(0, n)) {
    t = [...t.slice(0, hit - 1), gives, ...t.slice(hit + 2)];
    const i = t.findIndex((x, k) => x === '(' && t[k + 2] === ')');
    if (i >= 0) t = [...t.slice(0, i), t[i + 1], ...t.slice(i + 3)];
  }
  return t;
}

/** The machines on the belt. A value is { type: 'text' | 'int' | 'double', v }. */
export const MACHINES = {
  parse: { name: 'Integer.parseInt', about: 'text → number', go: (x) => (x.type === 'text' ? { type: 'int', v: Number(x.v) } : null) },
  add1: { name: '+ 1', about: 'add, or glue', go: (x) => (x.type === 'text' ? { type: 'text', v: `${x.v}1` } : { ...x, v: x.v + 1 }) },
  half: { name: '/ 2', about: 'whole division', go: (x) => (x.type === 'int' ? { type: 'int', v: Math.trunc(x.v / 2) } : null) },
  halfd: { name: '/ 2.0', about: 'exact division', go: (x) => (x.type === 'int' ? { type: 'double', v: x.v / 2 } : null) },
};
/** The value before the first machine, and after each one. null: the machine does not take it. */
export function belt(s, v) {
  const out = [{ type: 'text', v: s.typed }];
  for (const k of v) { const x = MACHINES[s.pool[k]].go(out.at(-1)); out.push(x); if (!x) break; }
  return out;
}

const place = (v, k, max) => (v.includes(k) ? v.filter((x) => x !== k) : v.length < max ? [...v, k] : v);
const nudged = (s, key) => s.nudge?.[key] || s.miss;

export const KINDS = {
  // Put the instructions in the right order. cards: { code, out?, needs? }
  order: {
    button: 'Run it',
    start: () => [],
    change: (s, v, k) => place(v, k, s.cards.length),
    ready: (s, v) => v.length === s.cards.length,
    beats: (s, v) => (tooEarly(s, v) >= 0 ? 1 : v.length),
    stop: tooEarly,
    solve: (s) => s.cards.map((_, i) => i),
    grade(s, v) {
      const i = tooEarly(s, v);
      if (i >= 0) return { ok: false, say: s.early || 'This line uses a box that does not exist yet. Java goes from the top down.' };
      return printedBy(s, v).join('\n') === s.goal ? { ok: true, say: s.why } : { ok: false, say: s.miss || 'Compare the two papers from the top. Which line comes first?' };
    },
    programs: (s) => (s.plain ? [] : [{ code: s.cards.map((c) => c.code).join('\n'), input: s.input, out: s.goal }]),
  },
  // A program with switches. knobs: lists of choices, outputs: what every setting prints
  knobs: {
    button: 'Run it',
    start: (s) => s.knobs.map(() => 0),
    change: (s, v, n) => v.map((x, i) => (i === n ? (x + 1) % s.knobs[i].length : x)),
    ready: () => true,
    beats: (s, v) => (outputOf(s, v)[0] === '!' ? 1 : lines(outputOf(s, v)).length),
    solve: (s) => Object.keys(s.outputs).find((k) => s.outputs[k] === s.goal).split('').map(Number),
    grade: (s, v) => (outputOf(s, v) === s.goal ? { ok: true, say: s.why } : { ok: false, say: outputOf(s, v)[0] === '!' ? outputOf(s, v).slice(1) : nudged(s, v.join('')) }),
    programs: (s) => Object.keys(s.outputs).map((k) => ({ code: fill(s, k.split('')), ...(s.outputs[k][0] === '!' ? { refused: true } : { out: s.outputs[k] }) })),
  },
  // Build a belt of machines and send the typed text through it. pool: names from MACHINES
  pipe: {
    button: 'Send it through',
    start: () => [],
    change: (s, v, k) => place(v, k, s.slots),
    ready: (s, v) => v.length > 0,
    beats: (s, v) => belt(s, v).length,
    solve: (s) => s.solution,
    grade(s, v) {
      const end = belt(s, v).at(-1);
      if (!end) return { ok: false, say: s.jam };
      return String(end.v) === s.goal ? { ok: true, say: s.why } : { ok: false, say: nudged(s, String(end.v)) };
    },
    programs: (s) => [{ code: s.code, input: [s.typed], out: s.prints }],
  },
  // Things in groups: division and remainder. goal: { full, rest }
  share: {
    button: 'Check',
    start: (s) => s.from,
    change: (s, v, n) => n,
    ready: () => true,
    beats: () => 0,
    solve: (s) => s.goal.full * s.per + s.goal.rest,
    grade: (s, v) => (Math.floor(v / s.per) === s.goal.full && v % s.per === s.goal.rest ? { ok: true, say: s.why } : { ok: false, say: Math.floor(v / s.per) === s.goal.full ? 'The full boxes are right. Now look at what is left over.' : 'Count the full boxes first, then what is left over.' }),
    programs: (s) => { const n = s.goal.full * s.per + s.goal.rest; return [{ code: `IO.println(${n} / ${s.per});\nIO.println(${n} % ${s.per});`, out: `${s.goal.full}\n${s.goal.rest}` }]; },
  },
  // You are the computer: say what each line does to the boxes. steps: { line, q, options, a, nudge, say, box? | out? }
  boxes: {
    tap: true,
    size: (s) => s.steps.length,
    right: (s, n) => s.steps[n].a,
    react: (s, n, x) => (x === s.steps[n].a ? { ok: true, say: s.steps[n].say } : { ok: false, say: s.steps[n].nudge }),
    programs: (s) => [{ code: s.code, out: s.steps.filter((x) => x.out).map((x) => x.options[x.a]).join('\n') }],
  },
  // Things arrive one by one, and each belongs somewhere. items: { text, bin, why }
  sort: {
    tap: true,
    size: (s) => s.items.length,
    right: (s, n) => s.items[n].bin,
    react: (s, n, x) => (x === s.items[n].bin ? { ok: true, say: '' } : { ok: false, say: s.items[n].why }),
    programs: () => [],
  },
  // Tap the operation that Java does next. steps: { hit: index of the operator, gives }
  fold: {
    tap: true,
    size: (s) => s.steps.length,
    right: (s, n) => s.steps[n].hit,
    react: (s, n, x) => (x === s.steps[n].hit ? { ok: true, say: s.steps[n].say } : { ok: false, say: s.steps[n].nudge }),
    programs: (s) => [{ code: `IO.println(${s.tokens.join(' ')});`, out: folded(s, s.steps.length)[0].replaceAll('"', '') }],
  },
  // Tap the right place. rows: text with "|" between the parts, asks: { q, a: 'row.part', say, nudge }
  spot: {
    tap: true,
    size: (s) => s.asks.length,
    right: (s, n) => s.asks[n].a,
    react: (s, n, x) => (x === s.asks[n].a ? { ok: true, say: s.asks[n].say } : { ok: false, say: s.asks[n].nudge }),
    programs: (s) => (s.breaks ? [{ code: s.rows.map((r) => r.replaceAll('|', '')).join('\n'), breaks: s.breaks }, { code: s.rows.map((r, i) => s.fixed[i] ?? r.replaceAll('|', '')).join('\n') }] : []),
  },
  // The picture and the code, side by side. rows: { see, code }
  recap: { programs: () => [], done: true },
};

export const programsOf = (screens = []) => screens.flatMap((s) => KINDS[s.kind].programs(s));
