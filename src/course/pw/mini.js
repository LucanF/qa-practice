// A small Playwright: same API and auto-waiting, driving the practice app in an iframe on this page.
// It covers what the lessons use. The same code runs with the real @playwright/test (see playwright-lab/).
import { createDb, handle } from '../../mock-api/sandbox.js';

const STEP = 25;
const ACTION_TIMEOUT = 1800;
const EXPECT_TIMEOUT = 1800;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const show = (v) => (typeof v === 'string' ? JSON.stringify(v) : v instanceof RegExp ? String(v) : JSON.stringify(v));
const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

const matches = (actual, wanted, exact) => {
  if (wanted === undefined) return true;
  const a = clean(actual);
  if (wanted instanceof RegExp) return wanted.test(a);
  return exact ? a === clean(wanted) : a.toLowerCase().includes(clean(wanted).toLowerCase());
};

const isVisible = (e) => {
  if (!e.isConnected) return false;
  const r = e.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && e.ownerDocument.defaultView.getComputedStyle(e).visibility !== 'hidden';
};
const INPUT_ROLES = { checkbox: 'checkbox', radio: 'radio', button: 'button', submit: 'button', search: 'searchbox', number: 'spinbutton', password: null };
function roleOf(e) {
  if (e.hasAttribute('role')) return e.getAttribute('role');
  const t = e.tagName.toLowerCase();
  if (t === 'input') return e.type in INPUT_ROLES ? INPUT_ROLES[e.type] : 'textbox';
  if (/^h[1-6]$/.test(t)) return 'heading';
  if (t === 'a') return e.hasAttribute('href') ? 'link' : null;
  return { button: 'button', select: 'combobox', textarea: 'textbox', table: 'table', tr: 'row', td: 'cell', th: 'columnheader', ul: 'list', ol: 'list', li: 'listitem', nav: 'navigation', main: 'main', header: 'banner', dialog: 'dialog', option: 'option', form: null, img: 'img' }[t] || null;
}
function labelOf(e) {
  if (e.getAttribute('aria-labelledby')) return clean(e.getAttribute('aria-labelledby').split(/\s+/).map((id) => e.ownerDocument.getElementById(id)?.textContent).join(' '));
  if (e.getAttribute('aria-label')) return e.getAttribute('aria-label');
  return e.labels?.length ? clean([...e.labels].map((l) => l.textContent).join(' ')) : '';
}
const nameOf = (e) => labelOf(e) || (/^(INPUT|SELECT|TEXTAREA|DIALOG|TABLE|UL)$/.test(e.tagName) ? e.placeholder || e.title || '' : clean(e.innerText ?? e.textContent));

class Locator {
  constructor(page, find, desc) { this.page = page; this.find = find; this.desc = desc; }
  _sub(pick, desc) { return new Locator(this.page, () => [...new Set(this.find().flatMap((root) => pick(root)))], `${this.desc}.${desc}`); }
  locator(css) { return this._sub((r) => [...r.querySelectorAll(css)], `locator(${show(css)})`); }
  getByRole(role, o = {}) {
    return this._sub((r) => [...r.querySelectorAll('*')].filter((e) => roleOf(e) === role && isVisible(e) && matches(nameOf(e), o.name, o.exact) && (o.level === undefined || e.tagName === `H${o.level}`) && (o.pressed === undefined || e.getAttribute('aria-pressed') === String(o.pressed))), `getByRole(${show(role)}${o.name !== undefined ? `, { name: ${show(o.name)} }` : ''})`);
  }
  getByLabel(t, o = {}) { return this._sub((r) => [...r.querySelectorAll('input,select,textarea,button,dialog,nav,[aria-label]')].filter((e) => labelOf(e) && matches(labelOf(e), t, o.exact)), `getByLabel(${show(t)})`); }
  getByText(t, o = {}) {
    return this._sub((r) => { const hit = [...r.querySelectorAll('*')].filter((e) => !/^(SCRIPT|STYLE|TEMPLATE)$/.test(e.tagName) && matches(e.textContent, t, o.exact)); return hit.filter((e) => !hit.some((x) => x !== e && e.contains(x))); }, `getByText(${show(t)})`);
  }
  getByTestId(id) { return this._sub((r) => [...r.querySelectorAll('[data-testid]')].filter((e) => (id instanceof RegExp ? id.test(e.dataset.testid) : e.dataset.testid === id)), `getByTestId(${show(id)})`); }
  getByPlaceholder(t, o = {}) { return this._sub((r) => [...r.querySelectorAll('[placeholder]')].filter((e) => matches(e.placeholder, t, o.exact)), `getByPlaceholder(${show(t)})`); }
  filter({ hasText, hasNotText, has } = {}) {
    return new Locator(this.page, () => this.find().filter((e) => matches(e.textContent, hasText) && !(hasNotText !== undefined && matches(e.textContent, hasNotText)) && (!has || has.find().some((x) => e.contains(x)))), `${this.desc}.filter({ ${has ? 'has: …' : `hasText: ${show(hasText)}`} })`);
  }
  nth(i) { return new Locator(this.page, () => this.find().slice(i, i === -1 ? undefined : i + 1), `${this.desc}.nth(${i})`); }
  first() { return this.nth(0); }
  last() { return this.nth(-1); }

  _one() {
    const all = this.find();
    if (all.length > 1) throw Object.assign(new Error(`strict mode violation: ${this.desc} resolved to ${all.length} elements. Make the locator more precise.`), { strict: true });
    return all[0];
  }
  _act(name, run, { enabled = true } = {}) {
    return this.page._track((async () => {
      const end = Date.now() + ACTION_TIMEOUT;
      let why = 'no element matches';
      for (;;) {
        this.page._alive();
        const e = this._one();
        if (e) {
          if (!isVisible(e)) why = 'the element is not visible';
          else if (enabled && e.disabled) why = 'the element is disabled';
          else { const v = run(e); await sleep(0); return v; }
        }
        if (Date.now() > end) throw new Error(`locator.${name}: Timeout. Waiting for ${this.desc}: ${why}.`);
        await sleep(STEP);
      }
    })());
  }
  click() { return this._act('click', (e) => { e.focus?.(); e.click(); }); }
  dblclick() { return this._act('dblclick', (e) => { e.click(); if (e.isConnected) e.click(); e.dispatchEvent(new e.ownerDocument.defaultView.MouseEvent('dblclick', { bubbles: true })); }); }
  fill(v) {
    return this._act('fill', (e) => {
      if (typeof v !== 'string') throw new Error('locator.fill: value must be a string.');
      if (!('value' in e) || e.tagName === 'SELECT' || e.type === 'checkbox') throw new Error(`locator.fill: ${this.desc} is not a text field.`);
      e.focus(); e.value = v;
      const W = e.ownerDocument.defaultView;
      e.dispatchEvent(new W.Event('input', { bubbles: true })); e.dispatchEvent(new W.Event('change', { bubbles: true }));
    });
  }
  pressSequentially(v) { return this.fill(v); }
  clear() { return this.fill(''); }
  press(key) {
    return this._act('press', (e) => {
      const W = e.ownerDocument.defaultView;
      e.focus(); e.dispatchEvent(new W.KeyboardEvent('keydown', { key, bubbles: true }));
      if (key === 'Enter' && e.form) e.form.requestSubmit();
    });
  }
  setChecked(on) { return this._act(on ? 'check' : 'uncheck', (e) => { if (e.checked !== on) e.click(); }); }
  check() { return this.setChecked(true); }
  uncheck() { return this.setChecked(false); }
  selectOption(v) {
    return this._act('selectOption', (e) => {
      const want = typeof v === 'object' ? v.label ?? v.value : v;
      const o = [...e.options].find((x) => x.value === want || x.label === want);
      if (!o) throw new Error(`locator.selectOption: no option ${show(want)}. Options: ${[...e.options].map((x) => x.label).join(', ')}`);
      e.value = o.value;
      const W = e.ownerDocument.defaultView;
      e.dispatchEvent(new W.Event('input', { bubbles: true })); e.dispatchEvent(new W.Event('change', { bubbles: true }));
    });
  }
  textContent() { return this._act('textContent', (e) => e.textContent, { enabled: false }); }
  innerText() { return this._act('innerText', (e) => e.innerText, { enabled: false }); }
  inputValue() { return this._act('inputValue', (e) => e.value, { enabled: false }); }
  getAttribute(n) { return this._act('getAttribute', (e) => e.getAttribute(n), { enabled: false }); }
  async count() { return this.find().length; }
  async all() { return this.find().map((_, i) => this.nth(i)); }
  async allTextContents() { return this.find().map((e) => e.textContent); }
  async allInnerTexts() { return this.find().map((e) => e.innerText); }
  async isVisible() { const e = this._one(); return Boolean(e && isVisible(e)); }
  async isEnabled() { return !this._one()?.disabled; }
  async isChecked() { return Boolean(this._one()?.checked); }
  waitFor({ state = 'visible' } = {}) { return state === 'visible' ? expect(this).toBeVisible() : expect(this).toBeHidden(); }
}

let current = null; // the page of the running test, so expect() can track missing awaits

export class Page {
  constructor(frame, html, bug) {
    this.frame = frame; this.html = html; this.bug = bug; this.routes = []; this.pending = 0; this.closed = false;
    this.root = new Locator(this, () => (frame.contentDocument?.documentElement ? [frame.contentDocument.documentElement] : []), 'page');
    for (const m of ['locator', 'getByRole', 'getByLabel', 'getByText', 'getByTestId', 'getByPlaceholder']) this[m] = (...a) => { const l = this.root[m](...a); l.desc = l.desc.replace(/^page\./, ''); return l; };
    this.keyboard = { press: async (key) => { const d = frame.contentDocument; const e = d.activeElement || d.body; e.dispatchEvent(new d.defaultView.KeyboardEvent('keydown', { key, bubbles: true })); if (key === 'Enter') e.form?.requestSubmit(); if (key === 'Escape') d.querySelector('dialog[open]')?.close(); } };
  }
  _alive() { if (this.closed) throw new Error('The test has already ended. Did you forget an await?'); }
  _track(p) { this.pending++; const done = () => { this.pending--; }; p.then(done, done); return p; }
  async _fetch(path, init) {
    const url = new URL(path, 'https://nibbl.test/nibbl/').href;
    for (const { match, fn } of [...this.routes].reverse()) {
      if (!match(url)) continue;
      return new Promise((resolve, reject) => {
        Promise.resolve(fn({
          request: () => ({ url: () => url, method: () => init?.method || 'GET' }),
          fulfill: async ({ status = 200, json, body, contentType } = {}) => resolve(new Response(json !== undefined ? JSON.stringify(json) : body ?? '', { status, headers: { 'content-type': contentType || 'application/json' } })),
          abort: async () => reject(new TypeError('Failed to fetch')),
          continue: async () => resolve(fetch(`${import.meta.env.BASE_URL}nibbl/${path}`, init)),
        })).catch(reject);
      });
    }
    return fetch(`${import.meta.env.BASE_URL}nibbl/${path}`, init);
  }
  goto(url) {
    return this._track((async () => {
      const hash = String(url).includes('#') ? `#${String(url).split('#')[1]}` : '';
      if (!/nibbl/.test(url) && url !== '/') throw new Error(`page.goto: this browser can only open the practice app. Use page.goto('/nibbl/index.html'). You used ${show(url)}.`);
      await new Promise((resolve) => {
        this.frame.onload = resolve;
        this.frame.srcdoc = this.html.replace('<script>', '<script>document.currentScript.remove(); window.__bug = window.parent.__nibblBug; window.fetch = (p, i) => window.parent.__nibblPage._fetch(p, i);');
        window.__nibblBug = this.bug || ''; window.__nibblPage = this;
      });
      if (hash) { this.frame.contentWindow.location.hash = hash; await sleep(20); }
    })());
  }
  reload() { return this.goto(this.url()); }
  url() { return `https://nibbl.test/nibbl/${this.frame.contentWindow?.location.hash || ''}`; }
  async title() { return this.frame.contentDocument.title; }
  async route(pattern, fn) {
    const re = pattern instanceof RegExp ? pattern : new RegExp(`^${String(pattern).replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '\u0000').replace(/\*/g, '[^/]*').replace(/\u0000\/?/g, '.*')}$`);
    this.routes.push({ pattern, match: (u) => re.test(u), fn });
  }
  async unroute(pattern) { this.routes = this.routes.filter((r) => r.pattern !== pattern); }
  waitForTimeout(ms) { return this._track(sleep(Math.min(ms, 5000))); }
  async waitForURL(u) { return expect(this).toHaveURL(u); }
}

function apiContext() {
  const db = createDb();
  const call = (method) => async (path, { data, headers = {}, params } = {}) => {
    const qs = params ? `?${new URLSearchParams(params)}` : '';
    const r = handle({ method, path: String(path).replace(/^(https?:\/\/[^/]+)?\/api\/v1/, '') + qs, headers: { ...(data !== undefined ? { 'content-type': 'application/json' } : {}), ...headers }, body: data === undefined ? undefined : JSON.stringify(data) }, db);
    return { status: () => r.status, ok: () => r.status >= 200 && r.status < 300, headers: () => r.headers, json: async () => JSON.parse(JSON.stringify(r.body)), text: async () => JSON.stringify(r.body), __api: true };
  };
  return Object.fromEntries(['get', 'post', 'put', 'patch', 'delete'].map((m) => [m, call(m.toUpperCase())]));
}

const equal = (a, b) => {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b || Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])];
  return keys.every((k) => equal(a[k], b[k]));
};
const partial = (a, b) => (b && typeof b === 'object' ? a && typeof a === 'object' && (!Array.isArray(b) || a.length === b.length) && Object.keys(b).every((k) => partial(a[k], b[k])) : Object.is(a, b));

export function expect(target, message) {
  const build = (not) => {
    const poll = (name, probe) => current._track((async () => {
      const end = Date.now() + EXPECT_TIMEOUT;
      for (;;) {
        current._alive();
        const { ok, got } = probe();
        if (ok !== not) return;
        if (Date.now() > end) throw new Error(`${message ? `${message}\n` : ''}expect(${target.desc || 'page'})${not ? '.not' : ''}.${name} failed. Received: ${got}`);
        await sleep(STEP);
      }
    })());
    const one = (name, test, hidden) => poll(name, () => { const e = target._one(); if (!e) return { ok: Boolean(hidden), got: 'no element' }; return test(e); });
    if (target instanceof Locator) {
      const text = (name, t, exact, get) => (Array.isArray(t)
        ? poll(name, () => { const got = target.find().map((e) => clean(e.innerText)); return { ok: got.length === t.length && t.every((x, i) => (x instanceof RegExp ? x.test(got[i]) : exact ? got[i] === clean(x) : got[i].includes(clean(x)))), got: show(got) }; })
        : one(name, (e) => { const got = clean(get(e)); return { ok: t instanceof RegExp ? t.test(got) : exact ? got === clean(t) : got.includes(clean(t)), got: show(got) }; }));
      return {
        toBeVisible: () => one('toBeVisible()', (e) => ({ ok: isVisible(e), got: 'hidden' })),
        toBeHidden: () => one('toBeHidden()', (e) => ({ ok: !isVisible(e), got: 'visible' }), true),
        toHaveText: (t) => text(`toHaveText(${show(t)})`, t, true, (e) => e.innerText),
        toContainText: (t) => text(`toContainText(${show(t)})`, t, false, (e) => e.innerText),
        toHaveValue: (t) => one(`toHaveValue(${show(t)})`, (e) => ({ ok: t instanceof RegExp ? t.test(e.value) : e.value === t, got: show(e.value) })),
        toHaveCount: (n) => poll(`toHaveCount(${n})`, () => { const k = target.find().length; return { ok: k === n, got: k }; }),
        toBeEnabled: () => one('toBeEnabled()', (e) => ({ ok: !e.disabled, got: 'disabled' })),
        toBeDisabled: () => one('toBeDisabled()', (e) => ({ ok: Boolean(e.disabled), got: 'enabled' })),
        toBeChecked: () => one('toBeChecked()', (e) => ({ ok: Boolean(e.checked), got: 'unchecked' })),
        toBeEmpty: () => one('toBeEmpty()', (e) => ({ ok: !(e.value ?? clean(e.textContent)), got: 'not empty' })),
        toHaveAttribute: (n, v) => one(`toHaveAttribute(${show(n)}, ${show(v)})`, (e) => { const g = e.getAttribute(n); return { ok: v === undefined ? g !== null : v instanceof RegExp ? v.test(g || '') : g === v, got: show(g) }; }),
        toHaveAccessibleName: (n) => one('toHaveAccessibleName', (e) => ({ ok: matches(nameOf(e), n, true), got: show(nameOf(e)) })),
      };
    }
    if (target instanceof Page) {
      return {
        toHaveURL: (u) => poll(`toHaveURL(${show(u)})`, () => ({ ok: u instanceof RegExp ? u.test(target.url()) : target.url().endsWith(u), got: target.url() })),
        toHaveTitle: (t) => poll(`toHaveTitle(${show(t)})`, () => { const g = target.frame.contentDocument.title; return { ok: t instanceof RegExp ? t.test(g) : g === t, got: show(g) }; }),
      };
    }
    const now = (name, ok, want) => { if (ok === not) throw new Error(`${message ? `${message}\n` : ''}expect(received)${not ? '.not' : ''}.${name}(${want === undefined ? '' : show(want)}) failed. Received: ${show(target)}`); };
    if (target?.__api) return { toBeOK: async () => { if (target.ok() === not) throw new Error(`expect(response)${not ? '.not' : ''}.toBeOK() failed. Status: ${target.status()}`); } };
    if (target instanceof Promise) target.catch(() => {});
    const num = typeof target === 'number';
    return {
      toBe: (v) => now('toBe', Object.is(target, v), v), toEqual: (v) => now('toEqual', equal(target, v), v), toStrictEqual: (v) => now('toStrictEqual', equal(target, v), v),
      toBeTruthy: () => now('toBeTruthy', Boolean(target)), toBeFalsy: () => now('toBeFalsy', !target), toBeNull: () => now('toBeNull', target === null),
      toBeDefined: () => now('toBeDefined', target !== undefined), toBeUndefined: () => now('toBeUndefined', target === undefined),
      toContain: (v) => now('toContain', target.includes(v), v), toContainEqual: (v) => now('toContainEqual', target.some((x) => equal(x, v)), v),
      toHaveLength: (n) => now('toHaveLength', target.length === n, n), toMatch: (r) => now('toMatch', r instanceof RegExp ? r.test(target) : target.includes(r), r),
      toBeGreaterThan: (n) => now('toBeGreaterThan', num && target > n, n), toBeGreaterThanOrEqual: (n) => now('toBeGreaterThanOrEqual', num && target >= n, n),
      toBeLessThan: (n) => now('toBeLessThan', num && target < n, n), toBeLessThanOrEqual: (n) => now('toBeLessThanOrEqual', num && target <= n, n),
      toBeCloseTo: (n, d = 2) => now('toBeCloseTo', Math.abs(target - n) < 10 ** -d / 2, n), toMatchObject: (o) => now('toMatchObject', partial(target, o), o),
      toHaveProperty: (k, v) => { const g = k.split('.').reduce((x, p) => x?.[p], target); now('toHaveProperty', v === undefined ? g !== undefined : equal(g, v), k); },
    };
  };
  const api = build(false);
  api.not = build(true);
  return api;
}
expect.soft = expect;

/** Loads the learner's TypeScript and collects its tests. */
async function collect(code) {
  const { transform } = await import('sucrase');
  let js;
  try {
    js = transform(code, { transforms: ['typescript', 'imports'] }).code;
  } catch (e) {
    throw new Error(`Your TypeScript does not parse. ${e.message}`);
  }
  const tests = [];
  const scope = [{ name: '', before: [], after: [] }];
  const make = (fixtures) => {
    const add = (name, a, b) => tests.push({ name: [...scope.map((s) => s.name).filter(Boolean), name].join(' › '), fn: b || a, before: scope.flatMap((s) => s.before), after: scope.flatMap((s) => s.after), scopes: [...scope], fixtures });
    const t = (name, a, b) => add(name, a, b);
    t.describe = (name, fn) => { scope.push({ name, before: [], after: [] }); fn(); scope.pop(); };
    t.beforeEach = (a, b) => scope.at(-1).before.push(b || a);
    t.afterEach = (a, b) => scope.at(-1).after.push(b || a);
    t.step = async (_n, fn) => fn();
    t.skip = () => {}; t.fixme = () => {}; t.setTimeout = () => {}; t.use = () => {};
    t.only = t;
    t.expect = expect;
    t.extend = (more) => make({ ...fixtures, ...more });
    return t;
  };
  const mod = { test: make({}), expect };
  const exports = {};
  const require = (name) => { if (/^@?playwright/.test(name)) return mod; throw new Error(`Cannot import ${show(name)} here. Only '@playwright/test' is available.`); };
  new Function('require', 'exports', 'module', js)(require, exports, { exports });
  return tests;
}

const needs = (fn) => (fn.toString().match(/^(?:async\s*)?(?:function\s*\w*\s*)?\(?\s*\{([^}]*)\}/)?.[1] || '').split(',').map((s) => s.split(':')[0].trim()).filter(Boolean);

async function runOne(t, frame, html, bug) {
  const page = new Page(frame, html, bug);
  current = page;
  const cache = { page, request: apiContext(), context: {}, browserName: 'chromium' };
  const cleanup = [];
  const get = async (name) => {
    if (name in cache) return cache[name];
    const def = t.fixtures[name];
    if (!def) throw new Error(`Unknown fixture "${name}".`);
    if (typeof def !== 'function') return (cache[name] = def);
    const deps = Object.fromEntries(await Promise.all(needs(def).map(async (d) => [d, await get(d)])));
    await new Promise((ready, fail) => {
      let finish;
      const run = def(deps, (value) => { cache[name] = value; ready(); return new Promise((r) => { finish = r; }); });
      cleanup.push(async () => { finish?.(); await run; });
      run.catch(fail);
    });
    return cache[name];
  };
  const call = async (fn) => { const args = {}; for (const n of needs(fn)) args[n] = await get(n); await fn(args, { title: t.name }); };
  let msg = '';
  const late = (e) => { e.preventDefault(); msg ||= `${e.reason?.message || e.reason} (Is an await missing?)`; };
  window.addEventListener('unhandledrejection', late);
  try {
    const limit = sleep(15000).then(() => { throw new Error('Test timeout of 15 s exceeded.'); });
    limit.catch(() => {});
    await Promise.race([limit, (async () => { for (const b of t.before) await call(b); await call(t.fn); })()]);
    if (page.pending > 0) msg = `The test finished while ${page.pending} step(s) were still running. You forgot an await.`;
    for (const a of t.after) await call(a);
  } catch (e) {
    msg = e.message || String(e);
  }
  page.closed = true;
  for (const c of cleanup.reverse()) await c().catch(() => {});
  await sleep(0);
  window.removeEventListener('unhandledrejection', late);
  return { name: t.name, ok: !msg, msg };
}

/** Same result shape as the Java harness. onStep(text) reports progress. */
export async function judgePlaywright(mission, code, frame, onStep = () => {}) {
  let tests;
  try {
    tests = await collect(code);
  } catch (e) {
    return { pass: false, error: e.message, checks: [] };
  }
  if (!tests.length) return { pass: false, checks: [{ name: 'Tests found', ok: false, msg: "No tests yet. Start with test('...', async ({ page }) => { ... });" }] };
  const html = await (await fetch(`${import.meta.env.BASE_URL}nibbl/index.html`)).text();
  const checks = [];
  for (const t of tests) { onStep(`Correct app: ${t.name}`); checks.push(await runOne(t, frame, html, '')); }
  const healthy = checks.every((c) => c.ok);
  const bugs = [];
  for (const [id, name] of mission.bugs || []) {
    let by = null;
    if (healthy) for (const t of tests) { onStep(`Planted bug: ${name}`); if (!(await runOne(t, frame, html, id)).ok) { by = t.name; break; } }
    bugs.push({ name, caught: Boolean(by), by });
  }
  const pass = healthy && bugs.every((b) => b.caught);
  // Style rules come last, so the learner first sees what the test really does.
  const plain = code.replace(/\/\*[\s\S]*?\*\/|(^|[^:'"])\/\/[^\n]*/g, '$1');
  const rule = pass && [...(mission.must || []).filter((r) => !r.re.test(plain)), ...(mission.mustNot || []).filter((r) => r.re.test(plain))][0];
  if (rule) return { pass: false, healthy, bugs, checks: [...checks, { name: 'Rule of this mission', ok: false, msg: rule.msg }] };
  return { pass, healthy, checks, bugs };
}
