import { useState } from 'react';
import { API_CASES, API_GROUPS } from '../lib/content.js';
import { progress, useProgress } from '../lib/progress.js';
import { runCase, buildRequest, createDb, sendOnce, BASE_PATH } from '../mock-api/runner.js';
import { USERS, TOKENS } from '../mock-api/sandbox.js';
import { shuffle } from '../lib/util.js';

const STATUS_TEXT = {
  200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden',
  404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 415: 'Unsupported Media Type', 422: 'Unprocessable Content', 500: 'Internal Server Error',
};

function pretty(body) {
  if (body === undefined) return '';
  if (typeof body !== 'string') return JSON.stringify(body, null, 2);
  try {
    return JSON.stringify(JSON.parse(body), null, 2);
  } catch {
    return body;
  }
}

function showLong(text) {
  return text.replace(/"(x{20,})"/g, (_, s) => `"${'x'.repeat(6)}… (${s.length} characters)"`);
}

export function formatRequest(req) {
  const head = Object.entries(req.headers).map(([k, v]) => `${k}: ${v}`).join('\n');
  const body = pretty(req.body);
  return showLong(`${req.method} ${BASE_PATH}${req.path}${head ? `\n${head}` : ''}${body ? `\n\n${body}` : ''}`);
}

export function formatResponse(res) {
  const head = Object.entries(res.headers).map(([k, v]) => `${k}: ${v}`).join('\n');
  const body = pretty(res.body);
  return showLong(`${res.status} ${STATUS_TEXT[res.status] || ''}${head ? `\n${head}` : ''}${body ? `\n\n${body}` : ''}`);
}

function Filters({ type, setType, group, setGroup, idPrefix }) {
  return (
    <>
      <label htmlFor={`${idPrefix}-type`}>Type</label>
      <select id={`${idPrefix}-type`} value={type} onChange={(e) => setType(e.target.value)}>
        <option value="all">Happy + negative</option>
        <option value="happy">Happy path only</option>
        <option value="negative">Negative only</option>
      </select>
      <label htmlFor={`${idPrefix}-group`}>Endpoint</label>
      <select id={`${idPrefix}-group`} value={group} onChange={(e) => setGroup(e.target.value)}>
        <option value="all">All endpoints</option>
        {API_GROUPS.map((g) => <option key={g}>{g}</option>)}
      </select>
    </>
  );
}

const filterCases = (type, group) => API_CASES.filter((c) => (type === 'all' || c.type === type) && (group === 'all' || c.group === group));

function Suite() {
  const [type, setType] = useState('all');
  const [group, setGroup] = useState('all');
  const [results, setResults] = useState({});
  const [open, setOpen] = useState(null);
  const cases = filterCases(type, group);
  const ran = cases.filter((c) => results[c.id]);
  const passed = ran.filter((c) => results[c.id].pass).length;

  const run = (list) => {
    const next = { ...results };
    for (const c of list) next[c.id] = runCase(c);
    setResults(next);
  };

  return (
    <>
      <p className="lead">
        A ready-made regression suite for the ShopLite sandbox API. Each test is a request plus the expected status, body and
        headers. Happy path tests check that valid requests succeed; negative tests check that invalid ones fail in a controlled way.
      </p>
      <div className="bar">
        <Filters type={type} setType={setType} group={group} setGroup={setGroup} idPrefix="suite" />
        <button className="btn" onClick={() => run(cases)}>Run {cases.length} tests</button>
        <a className="btn ghost" href="/shoplite.postman_collection.json" download>Postman collection</a>
      </div>
      {ran.length > 0 && (
        <p className="summary" role="status">
          <span className="ok">{passed} passed</span>
          {ran.length - passed > 0 && <span className="bad">{ran.length - passed} failed</span>}
          <span style={{ color: 'var(--mute)', fontWeight: 400 }}>of {cases.length} · each test starts from fresh seed data</span>
        </p>
      )}
      <div className="cases">
        {cases.map((c) => {
          const r = results[c.id];
          const req = buildRequest(c.request);
          const isOpen = open === c.id;
          return (
            <div className="case" key={c.id}>
              <button onClick={() => setOpen(isOpen ? null : c.id)} aria-expanded={isOpen}>
                <span className={`st ${r ? (r.pass ? 'pass' : 'fail') : ''}`}>{r ? (r.pass ? 'PASS' : 'FAIL') : 'NOT RUN'}</span>
                <span className={`tag ${c.type}`}>{c.type}</span>
                <span>
                  {c.title}
                  <br />
                  <span className="code">{req.method} {req.path.length > 60 ? `${req.path.slice(0, 60)}…` : req.path} → {c.expect.status}</span>
                </span>
                <span aria-hidden="true">{isOpen ? '▴' : '▾'}</span>
              </button>
              {isOpen && (
                <div className="case-body">
                  <p style={{ margin: 0 }}>{c.explanation}</p>
                  {c.before && (
                    <p className="note" style={{ margin: 0 }}>
                      Setup: first sends {c.before.map((b) => `${b.method} ${b.path}`).join(', ')}.
                    </p>
                  )}
                  <div className="two">
                    <div>
                      <h4>Request</h4>
                      <pre className="http">{formatRequest(req)}</pre>
                    </div>
                    <div>
                      <h4>{r ? 'Actual response' : 'Response'}</h4>
                      {r ? <pre className="http">{formatResponse(r.response)}</pre> : <button className="btn small" onClick={() => run([c])}>Run this test</button>}
                    </div>
                  </div>
                  {r && (
                    <div>
                      <h4>Assertions</h4>
                      <ul className="checks">
                        {r.checks.map((ch) => (
                          <li key={ch.name} className={ch.pass ? '' : 'fail'}>
                            {ch.name} {!ch.pass && <small>(actual: {String(ch.actual)})</small>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

const STATUS_POOL = [200, 201, 204, 400, 401, 403, 404, 405, 409, 415, 422, 500];

function makeOptions(c) {
  const correct = c.expect.status;
  const near = STATUS_POOL.filter((s) => s !== correct && Math.floor(s / 100) === Math.floor(correct / 100));
  const far = STATUS_POOL.filter((s) => s !== correct && !near.includes(s));
  const distractors = [...shuffle(near).slice(0, 2), ...shuffle(far)].slice(0, 3);
  return shuffle([correct, ...distractors]);
}

function Predict() {
  const p = useProgress();
  const [type, setType] = useState('all');
  const [group, setGroup] = useState('all');
  const [round, setRound] = useState(null);

  const start = () => {
    const list = shuffle(filterCases(type, group)).map((c) => ({ c, options: makeOptions(c), pick: null }));
    setRound({ list, i: 0 });
  };

  if (!round) {
    const done = API_CASES.filter((c) => p.predict[c.id] === 1).length;
    return (
      <>
        <p className="lead">
          Read the request and predict the status code before you see the response. This trains the reflex interviewers
          look for: knowing what a correct API should answer, for good requests and bad ones.
        </p>
        <div className="bar">
          <Filters type={type} setType={setType} group={group} setGroup={setGroup} idPrefix="predict" />
          <button className="btn" onClick={start}>Start ({filterCases(type, group).length})</button>
        </div>
        <p className="note">You have predicted {done} of {API_CASES.length} responses correctly.</p>
      </>
    );
  }

  if (round.i >= round.list.length) {
    const ok = round.list.filter((x) => x.pick === x.c.expect.status).length;
    return (
      <>
        <div className="score">
          <div className="big">{ok}/{round.list.length}</div>
          <div><h2 style={{ fontSize: 24, margin: 0 }}>status codes predicted correctly</h2></div>
        </div>
        <div className="nav2">
          <button className="btn" onClick={start}>Go again</button>
          <button className="btn ghost" onClick={() => setRound(null)}>Change filters</button>
        </div>
      </>
    );
  }

  const item = round.list[round.i];
  const { c } = item;
  const answered = item.pick !== null;
  const result = answered ? runCase(c) : null;
  const choose = (code) => {
    if (answered) return;
    progress.recordPrediction(c.id, code === c.expect.status);
    setRound({ ...round, list: round.list.map((x, j) => (j === round.i ? { ...x, pick: code } : x)) });
  };

  return (
    <>
      <div className="meta">
        <span>Request {round.i + 1} of {round.list.length}</span>
        <span className={`tag ${c.type}`}>{c.type}</span>
        <span className="tag">{c.group}</span>
      </div>
      <div className="prog"><i style={{ width: `${(round.i / round.list.length) * 100}%` }} /></div>
      <p className="q">{c.title}: what status code should the API return?</p>
      {c.before && <p className="note">Before this request: {c.before.map((b) => `${b.method} ${b.path}`).join(', ')}.</p>}
      <pre className="http">{formatRequest(buildRequest(c.request))}</pre>
      <div className="opts" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', marginTop: 14 }}>
        {item.options.map((code) => {
          let cls = '';
          if (answered) {
            if (code === c.expect.status) cls = 'ok';
            else if (code === item.pick) cls = 'bad';
          }
          return (
            <button key={code} className={`opt ${cls}`} disabled={answered} onClick={() => choose(code)}>
              <span><strong className="status-code">{code}</strong> {STATUS_TEXT[code]}</span>
            </button>
          );
        })}
      </div>
      {answered && (
        <>
          <div className="exp" role="status">
            <strong>{item.pick === c.expect.status ? 'Correct.' : `Not quite: ${c.expect.status} ${STATUS_TEXT[c.expect.status]}.`}</strong> {c.explanation}
          </div>
          <h4>Actual response</h4>
          <pre className="http">{formatResponse(result.response)}</pre>
        </>
      )}
      <div className="nav2">
        <button className="btn ghost" onClick={() => setRound(null)}>Stop</button>
        <button className="btn push" disabled={!answered} onClick={() => setRound({ ...round, i: round.i + 1 })}>Next</button>
      </div>
    </>
  );
}

const EXAMPLES = [
  { label: 'Login (Alice)', method: 'POST', path: '/auth/login', auth: 'none', body: '{\n  "email": "alice@example.com",\n  "password": "Passw0rd!"\n}' },
  { label: 'List products', method: 'GET', path: '/products?limit=3', auth: 'none', body: '' },
  { label: 'Create product (admin)', method: 'POST', path: '/products', auth: 'admin', body: '{\n  "name": "Webcam HD",\n  "price": 49.99,\n  "category": "electronics",\n  "stock": 20\n}' },
  { label: 'Place order (Alice)', method: 'POST', path: '/orders', auth: 'alice', body: '{\n  "productId": 1,\n  "quantity": 2\n}' },
  { label: "Bob's order as Alice", method: 'GET', path: '/orders/5001', auth: 'alice', body: '' },
];

function Playground() {
  const [db, setDb] = useState(createDb);
  const [method, setMethod] = useState('GET');
  const [path, setPath] = useState('/products');
  const [auth, setAuth] = useState('none');
  const [extraHeaders, setExtraHeaders] = useState('');
  const [body, setBody] = useState('');
  const [history, setHistory] = useState([]);

  const send = () => {
    const headers = {};
    for (const line of extraHeaders.split('\n')) {
      const i = line.indexOf(':');
      if (i > 0) headers[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
    if (auth !== 'none') headers.Authorization = `Bearer ${TOKENS[auth]}`;
    if (body.trim() && !Object.keys(headers).some((h) => h.toLowerCase() === 'content-type')) headers['Content-Type'] = 'application/json';
    const req = { method, path: path.startsWith('/') ? path : `/${path}`, headers, body: body.trim() ? body : undefined };
    const res = sendOnce(req, db);
    setHistory([{ req, res, at: Date.now() }, ...history].slice(0, 20));
  };

  const live = typeof window !== 'undefined' ? `${window.location.origin}${BASE_PATH}` : BASE_PATH;
  const last = history[0];
  const curl = last
    ? `curl -i -X ${last.req.method} '${live}${last.req.path}'${Object.entries(last.req.headers).map(([k, v]) => ` \\\n  -H '${k}: ${v}'`).join('')}${last.req.body ? ` \\\n  -d '${last.req.body.replace(/'/g, "'\\''")}'` : ''}`
    : '';

  return (
    <>
      <p className="lead">
        Send your own requests to the sandbox. Data changes persist until you reset, so you can create, update and delete.
        Try to break it: wrong types, missing fields, other users' ids, odd methods.
      </p>
      <div className="bar">
        <span style={{ fontSize: 14, color: 'var(--mute)', fontWeight: 600 }}>Examples</span>
        {EXAMPLES.map((ex) => (
          <button key={ex.label} className="btn ghost small" onClick={() => { setMethod(ex.method); setPath(ex.path); setAuth(ex.auth); setBody(ex.body); }}>
            {ex.label}
          </button>
        ))}
      </div>
      <div className="pg">
        <div className="line">
          <label className="visually-hidden" htmlFor="pg-method">Method</label>
          <select id="pg-method" value={method} onChange={(e) => setMethod(e.target.value)}>
            {['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'].map((m) => <option key={m}>{m}</option>)}
          </select>
          <input type="text" aria-label="Path" value={path} onChange={(e) => setPath(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} />
          <select aria-label="Authenticate as" value={auth} onChange={(e) => setAuth(e.target.value)}>
            <option value="none">No token</option>
            <option value="alice">Alice (customer)</option>
            <option value="bob">Bob (customer)</option>
            <option value="admin">Admin</option>
            <option value="expired">Expired token</option>
          </select>
          <button className="btn" onClick={send}>Send</button>
          <button className="btn ghost" onClick={() => { setDb(createDb()); setHistory([]); }}>Reset data</button>
        </div>
        <label htmlFor="pg-headers" className="note" style={{ margin: 0 }}>Extra headers (one per line, e.g. Idempotency-Key: abc-123)</label>
        <textarea id="pg-headers" rows={2} value={extraHeaders} onChange={(e) => setExtraHeaders(e.target.value)} />
        <label htmlFor="pg-body" className="note" style={{ margin: 0 }}>Body (JSON)</label>
        <textarea id="pg-body" rows={6} value={body} onChange={(e) => setBody(e.target.value)} />
      </div>
      {last && (
        <div className="two" style={{ marginTop: 16 }}>
          <div>
            <h4>Response</h4>
            <pre className="http">{formatResponse(last.res)}</pre>
          </div>
          <div>
            <h4>Same request with cURL (public sandbox)</h4>
            <pre className="http">{curl}</pre>
            <p className="note">The public endpoint starts from fresh seed data on every request, so writes are not kept there.</p>
          </div>
        </div>
      )}
      {history.length > 1 && (
        <>
          <h4>History</h4>
          <ul className="checks" style={{ fontFamily: 'var(--mono)' }}>
            {history.slice(1).map((h) => (
              <li key={h.at} className={h.res.status >= 400 ? 'fail' : ''}>{h.res.status} · {h.req.method} {h.req.path}</li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

const ENDPOINTS = [
  ['GET', '/health', '–', 'Service status'],
  ['POST', '/auth/login', '–', 'Body {email, password}. Returns a bearer token'],
  ['GET', '/users/me', 'any user', 'Current user profile'],
  ['GET', '/products', '–', 'Query: category (electronics | home | office), limit (1–50, default 20)'],
  ['GET', '/products/{id}', '–', 'One product'],
  ['POST', '/products', 'admin', 'Body {name (1–100 chars), price (> 0), category, stock (integer ≥ 0)}'],
  ['PUT', '/products/{id}', 'admin', 'Replace all fields'],
  ['PATCH', '/products/{id}', 'admin', 'Update some fields'],
  ['DELETE', '/products/{id}', 'admin', 'Returns 204'],
  ['POST', '/orders', 'any user', 'Body {productId, quantity (1–10)}. Optional Idempotency-Key header'],
  ['GET', '/orders/{id}', 'owner or admin', 'Order 5001 belongs to Bob'],
];

function Reference() {
  const live = typeof window !== 'undefined' ? `${window.location.origin}${BASE_PATH}` : BASE_PATH;
  return (
    <>
      <p className="lead">
        ShopLite is a small shop API built for practice. Use it here, or call the public copy at <code>{live}</code> from
        Postman, Insomnia, cURL, REST Assured or Playwright.
      </p>
      <h3 style={{ marginBottom: 8 }}>Endpoints</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Method</th><th>Path</th><th>Auth</th><th>Notes</th></tr></thead>
          <tbody>
            {ENDPOINTS.map(([m, p, a, n]) => (
              <tr key={m + p}><td><code>{m}</code></td><td><code>{p}</code></td><td>{a}</td><td>{n}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3 style={{ margin: '22px 0 8px' }}>Test accounts</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Email</th><th>Password</th><th>Role</th><th>Token</th></tr></thead>
          <tbody>
            {USERS.map((u) => (
              <tr key={u.email}><td><code>{u.email}</code></td><td><code>{u.password}</code></td><td>{u.role}</td><td><code>{u.token}</code></td></tr>
            ))}
            <tr><td colSpan={3}>An expired token, for negative tests</td><td><code>{TOKENS.expired}</code></td></tr>
          </tbody>
        </table>
      </div>
      <p className="note">Send tokens as <code>Authorization: Bearer &lt;token&gt;</code>. Errors always use the shape {'{ "error": "code", "message": "…" }'}, with a details array for validation errors.</p>
    </>
  );
}

const TABS = [
  ['suite', 'Test suite', Suite],
  ['predict', 'Predict the response', Predict],
  ['playground', 'Playground', Playground],
  ['reference', 'API reference', Reference],
];

export default function ApiLab() {
  const [tab, setTab] = useState('suite');
  const Current = TABS.find((t) => t[0] === tab)[2];
  const happy = API_CASES.filter((c) => c.type === 'happy').length;
  return (
    <>
      <h2>API Testing Lab</h2>
      <div className="meta">
        <span className="tag happy">{happy} happy path</span>
        <span className="tag negative">{API_CASES.length - happy} negative</span>
        <span>tests against the ShopLite sandbox API</span>
      </div>
      <div className="tabs" role="tablist">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      <Current />
    </>
  );
}
