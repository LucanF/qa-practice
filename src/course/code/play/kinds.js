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

/** What the first n steps have printed. out: true prints the chosen option, a text prints itself. */
export const printedIn = (s, n) => s.steps.slice(0, n).filter((x) => x.out !== undefined).map((x) => (x.out === true ? x.options[x.a] : x.out));
/** The picture after n steps. Each step names only what it changes; null takes a part away. */
export function sceneOf(s, n) {
  const scene = { names: {}, things: {}, pile: [], ...s.first };
  for (const { see } of s.steps.slice(0, n)) {
    if (!see) continue;
    for (const part of ['names', 'things']) if (see[part]) scene[part] = Object.fromEntries(Object.entries({ ...scene[part], ...see[part] }).filter(([, v]) => v !== null));
    if (see.pile) scene.pile = see.pile;
  }
  return scene;
}

export const numbersOf = (s) => Array.from({ length: s.to - s.from + 1 }, (_, i) => s.from + i);
const asked = (s, n) => s.cond.replace(new RegExp(`\\b${s.v}\\b`, 'g'), n);

/** Every tap of a binary search: open a box, throw away a side. */
export function searchOf(s) {
  const out = [];
  let low = 0;
  let high = s.data.length - 1;
  while (low <= high) {
    const mid = (low + high) / 2;
    const got = s.data[mid];
    out.push({ open: true, x: mid, got, low, high });
    if (got === s.find) break;
    const x = got < s.find ? 'left' : 'right';
    const before = { low, high };
    if (x === 'left') low = mid + 1; else high = mid - 1;
    out.push({ x, got, mid, ...before, left: high - low + 1 });
  }
  return out;
}

/** Every pair that bubble sort looks at. sortedBy: which card is where after n of them. */
export function sortingOf(s) {
  const a = [...s.data];
  const out = [];
  for (let end = a.length - 1; end > 0; end--) for (let i = 0; i < end; i++) {
    const swap = a[i] > a[i + 1];
    out.push({ i, end, a: a[i], b: a[i + 1], x: swap ? 'swap' : 'leave', last: i === end - 1 });
    if (swap) [a[i], a[i + 1]] = [a[i + 1], a[i]];
  }
  return out;
}
export function sortedBy(s, n) {
  const at = s.data.map((_, i) => i);
  for (const { i, x } of sortingOf(s).slice(0, n)) if (x === 'swap') [at[i], at[i + 1]] = [at[i + 1], at[i]];
  return at;
}

/** Stations of a stream. go works on the whole list. */
export const STATIONS = {
  over8: { code: '.filter(p -> p > 8)', about: 'keeps what is over 8', go: (l) => l.filter((x) => x > 8) },
  even: { code: '.filter(p -> p % 2 == 0)', about: 'keeps even numbers', go: (l) => l.filter((x) => x % 2 === 0) },
  twice: { code: '.map(p -> p * 2)', about: 'doubles each one', go: (l) => l.map((x) => x * 2) },
  plus1: { code: '.map(p -> p + 1)', about: 'adds 1 to each', go: (l) => l.map((x) => x + 1) },
  sorted: { code: '.sorted()', about: 'small to large', go: (l) => [...l].sort((a, b) => a - b) },
  two: { code: '.limit(2)', about: 'only the first two', go: (l) => l.slice(0, 2) },
};
export const flow = (s, v) => v.reduce((out, k) => [...out, STATIONS[s.pool[k]].go(out.at(-1))], [s.data]);

export const cell = (v) => (v === null ? 'NULL' : String(v));
export const partnerOf = (s, n) => s.right.data.findIndex((r) => r[s.right.cols.indexOf(s.on[1])] === s.left.data[n][s.left.cols.indexOf(s.on[0])]);
/** The rows of the join after n rows on the left. show: columns as 'left.name' or 'right.name'. */
export function joined(s, n) {
  return s.left.data.slice(0, n).map((l, i) => [l, s.right.data[partnerOf(s, i)]]).filter(([, r]) => r || s.keep)
    .map(([l, r]) => s.show.map((c) => { const [side, name] = c.split('.'); const [t, row] = side === s.left.as ? [s.left, l] : [s.right, r]; return row ? row[t.cols.indexOf(name)] : null; }));
}
/** The script that makes the small tables of a screen. */
export const scriptOf = (tables) => tables.map((t) => `CREATE TABLE ${t.name} (${t.cols.join(', ')});\nINSERT INTO ${t.name} VALUES ${t.data.map((r) => `(${r.map((v) => (v === null ? 'NULL' : typeof v === 'number' ? v : `'${v}'`)).join(', ')})`).join(', ')};`).join('\n');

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
  // You are the computer: say what each line does to the boxes. steps: { line, q, options, a, nudge, say, box?, put?, out? }.
  // box gets the chosen option, or put. out: true prints the chosen option, a text prints itself.
  boxes: {
    tap: true,
    size: (s) => s.steps.length,
    right: (s, n) => s.steps[n].a,
    react: (s, n, x) => (x === s.steps[n].a ? { ok: true, say: s.steps[n].say } : { ok: false, say: s.steps[n].nudge }),
    programs: (s) => [{ code: s.code, out: printedIn(s, s.steps.length).join('\n') }],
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
  // Look inside the memory: names, the things they point to, waiting calls. Every step may change the picture (see).
  memory: {
    tap: true,
    size: (s) => s.steps.length,
    right: (s, n) => s.steps[n].a,
    react: (s, n, x) => (x === s.steps[n].a ? { ok: true, say: s.steps[n].say } : { ok: false, say: s.steps[n].nudge }),
    programs: (s) => [{ code: s.code, out: printedIn(s, s.steps.length).join('\n'), crash: s.crash }],
  },
  // Tap every number that makes the condition true. cond, v: the name in it, from, to, goal: the right numbers
  line: {
    button: 'Check',
    start: () => [],
    change: (s, v, n) => (v.includes(n) ? v.filter((x) => x !== n) : [...v, n]),
    ready: (s, v) => v.length > 0,
    beats: (s) => s.to - s.from + 1,
    solve: (s) => s.goal,
    grade(s, v) {
      const n = numbersOf(s).find((x) => v.includes(x) !== s.goal.includes(x));
      return n === undefined ? { ok: true, say: s.why } : { ok: false, say: `Look at **${n}**. \`${asked(s, n)}\` is **${s.goal.includes(n)}**.${s.miss ? ` ${s.miss}` : ''}` };
    },
    programs: (s) => [{ code: `for (int ${s.v} = ${s.from}; ${s.v} <= ${s.to}; ${s.v}++) {\n    if (${s.cond}) IO.println(${s.v});\n}`, out: [...s.goal].sort((a, b) => a - b).join('\n') }],
  },
  // Switches that are worth 8, 4, 2, 1. value: the ones that are on
  bits: {
    button: 'Check',
    start: () => [],
    change: (s, v, n) => (v.includes(n) ? v.filter((x) => x !== n) : [...v, n]),
    ready: (s, v) => v.length > 0,
    beats: () => 0,
    solve: (s) => s.places.filter((p) => s.goal & p),
    grade(s, v) {
      const sum = v.reduce((a, b) => a + b, 0);
      return sum === s.goal ? { ok: true, say: s.why } : { ok: false, say: `The lights that are on make ${sum}. You need ${s.goal}. Start with the largest one that still fits.` };
    },
    programs: (s) => [{ code: `IO.println(Integer.toBinaryString(${s.goal}));`, out: s.places.map((p) => (s.goal & p ? 1 : 0)).join('').replace(/^0+/, '') }],
  },
  // Binary search: open the middle box, throw away the wrong half. data: sorted, an odd number of boxes
  halve: {
    tap: true,
    size: (s) => searchOf(s).length,
    right: (s, n) => searchOf(s)[n].x,
    react(s, n, x) {
      const step = searchOf(s)[n];
      if (x !== step.x) return { ok: false, say: step.open ? 'You can, but it is a bad deal. Only the **middle** box throws away half, whatever is in it.' : `The box says ${step.got}, and you look for ${s.find}. The boxes are sorted. On which side can it **not** be?` };
      if (step.open) return { ok: true, say: step.got === s.find ? '' : `${step.got} is too ${step.got < s.find ? 'small' : 'large'}. Which half can go?` };
      return { ok: true, say: `${step.left} box${step.left === 1 ? '' : 'es'} left. The middle again!` };
    },
    programs: (s) => [{ code: `int[] a = {${s.data.join(', ')}};\nint low = 0;\nint high = a.length - 1;\nwhile (low <= high) {\n    int mid = (low + high) / 2;\n    IO.println(a[mid]);\n    if (a[mid] == ${s.find}) break;\n    if (a[mid] < ${s.find}) low = mid + 1;\n    else high = mid - 1;\n}`, out: searchOf(s).filter((x) => x.open).map((x) => x.got).join('\n') }],
  },
  // Bubble sort by hand: swap these two, or leave them?
  bubble: {
    tap: true,
    size: (s) => sortingOf(s).length,
    right: (s, n) => sortingOf(s)[n].x,
    react(s, n, x) {
      const { x: good, a, b, last } = sortingOf(s)[n];
      if (x !== good) return { ok: false, say: `The smaller one belongs on the left. ${a} and ${b}: is that already so?` };
      return { ok: true, say: last ? 'The end of a pass. The largest one has arrived at its place, and rests.' : good === 'swap' ? `${b} goes left, ${a} goes right.` : 'Already fine. Next two.' };
    },
    programs: (s) => [{ code: `int[] a = {${s.data.join(', ')}};\nfor (int end = a.length - 1; end > 0; end--) {\n    for (int i = 0; i < end; i++) {\n        if (a[i] > a[i + 1]) {\n            int keep = a[i];\n            a[i] = a[i + 1];\n            a[i + 1] = keep;\n        }\n    }\n}\nIO.println(Arrays.toString(a));`, out: `[${sortedBy(s, sortingOf(s).length).map((i) => s.data[i]).join(', ')}]` }],
  },
  // A stream as a belt for many values. pool: names from STATIONS
  stream: {
    button: 'Start the belt',
    start: () => [],
    change: (s, v, k) => place(v, k, s.slots),
    ready: (s, v) => v.length > 0,
    beats: (s, v) => v.length + 1,
    solve: (s) => s.solution,
    grade: (s, v) => { const end = flow(s, v).at(-1).join(', '); return end === s.goal.join(', ') ? { ok: true, say: s.why } : { ok: false, say: nudged(s, v.map((k) => s.pool[k]).join('>')) }; },
    // Every possible belt, in one program.
    programs(s) {
      const belts = s.pool.flatMap((_, a) => [[a], ...(s.slots > 1 ? s.pool.map((__, b) => [a, b]).filter(([x, y]) => x !== y) : [])]);
      return [{ code: belts.map((v) => `IO.println(List.of(${s.data.join(', ')}).stream()${v.map((k) => STATIONS[s.pool[k]].code).join('')}.toList());`).join('\n'), out: belts.map((v) => `[${flow(s, v).at(-1).join(', ')}]`).join('\n') }];
    },
  },
  // SQL: tap the rows that the query returns. table: { name, cols, data }, goal: row numbers, start: rows that are ticked at first,
  // show: other text for the reader (an UPDATE hits the rows that sql selects)
  rows: {
    button: 'Run the query',
    start: (s) => s.start || [],
    change: (s, v, n) => (v.includes(n) ? v.filter((x) => x !== n) : [...v, n]),
    ready: () => true,
    beats: (s) => s.table.data.length,
    solve: (s) => s.goal,
    grade(s, v) {
      const n = s.table.data.findIndex((_, i) => v.includes(i) !== s.goal.includes(i));
      return n < 0 ? { ok: true, say: s.why } : { ok: false, say: s.nudge?.[n] || `${s.goal.includes(n) ? 'This row is missing' : 'This row does not fit'}: ${s.table.data[n].map(cell).join(', ')}. ${s.miss || ''}` };
    },
    programs: (s) => [{ sql: s.sql, tables: [s.table], rows: s.goal.map((i) => Object.fromEntries(s.table.cols.map((c, k) => [c, s.table.data[i][k]]))) }],
  },
  // SQL with switches. outputs: what every setting returns, the column names in the first line
  query: {
    button: 'Run the query',
    start: (s) => s.knobs.map(() => 0),
    change: (s, v, n) => v.map((x, i) => (i === n ? (x + 1) % s.knobs[i].length : x)),
    ready: () => true,
    beats: () => 1,
    solve: (s) => Object.keys(s.outputs).find((k) => s.outputs[k] === s.goal).split('').map(Number),
    grade: (s, v) => (outputOf(s, v) === s.goal ? { ok: true, say: s.why } : { ok: false, say: nudged(s, v.join('')) }),
    programs: (s) => Object.keys(s.outputs).map((k) => ({ sql: fill(s, k.split('')), tables: s.tables, ...(s.outputs[k][0] === '!' ? { refused: true } : { out: s.outputs[k], heads: true }) })),
  },
  // SQL: be the JOIN. For every row on the left, tap its partner on the right (-1: nobody)
  match: {
    tap: true,
    size: (s) => s.left.data.length,
    right: (s, n) => partnerOf(s, n),
    react(s, n, x) {
      const id = s.left.data[n][s.left.cols.indexOf(s.on[0])];
      if (x !== partnerOf(s, n)) return { ok: false, say: `Read \`${s.on[0]}\` in the yellow row: it is **${cell(id)}**. Which row on the right has the \`${s.on[1]}\` ${cell(id)}? Perhaps none.` };
      return { ok: true, say: x >= 0 ? 'A pair. It becomes one long row.' : s.keep ? 'Nobody. `LEFT JOIN` keeps the row anyway, and fills the gap with NULL.' : 'Nobody. A normal `JOIN` drops this row, without a word.' };
    },
    programs: (s) => [{ sql: s.sql, tables: [s.left, s.right], out: joined(s, s.left.data.length).map((r) => r.map(cell).join('|')).join('\n') }],
  },
  // The picture and the code, side by side. rows: { see, code }
  recap: { programs: () => [], done: true },
};

export const programsOf = (screens = []) => screens.flatMap((s) => KINDS[s.kind].programs(s));
