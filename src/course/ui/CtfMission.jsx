// A tiny browser with the tools of a pentester. The site is simulated in this tab: no request leaves the page.
import { useCallback, useEffect, useRef, useState } from 'react';
import { react } from '../../lib/mascot.js';
import { b64, frameHtml, openSite, unb64 } from '../ctf/site.js';
import Md from './Md.jsx';

const headText = (h) => Object.entries(h).map(([k, v]) => `${k}: ${v}`).join('\n');
const parseHeaders = (t) => Object.fromEntries(t.split('\n').map((l) => l.match(/^\s*([^:]+):\s*(.*)$/)).filter(Boolean).map((m) => [m[1].trim().toLowerCase(), m[2].trim()]));
const url64 = (s) => b64(s).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const TRANSFORMS = {
  'Base64 → text': unb64, 'Text → Base64': b64, 'URL → text': (s) => decodeURIComponent(s.replace(/\+/g, ' ')), 'Text → URL': encodeURIComponent,
  'Read a JWT': (s) => s.split('.').slice(0, 2).map(unb64).join('\n'),
  'Text → JWT part': url64,
};

function Decoder() {
  const [text, setText] = useState('');
  const [out, setOut] = useState('');
  const run = (name) => { try { setOut(TRANSFORMS[name](text.trim())); } catch { setOut('This text does not have that format.'); } };
  return (
    <div className="tool">
      <label><span>Input</span><textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} /></label>
      <div className="help">{Object.keys(TRANSFORMS).map((n) => <button type="button" className="btn ghost small" key={n} onClick={() => run(n)}>{n}</button>)}</div>
      <label><span>Output</span><textarea rows={3} readOnly value={out} /></label>
      <button type="button" className="linklike" onClick={() => setText(out)}>Use the output as input</button>
    </div>
  );
}

export default function CtfMission({ mission, done, onWin, children }) {
  const site = useRef(null);
  const frame = useRef(null);
  const out = useRef(null);
  const [tab, setTab] = useState('Page');
  const [addr, setAddr] = useState('');
  const [res, setRes] = useState(null);
  const [req, setReq] = useState({ method: 'GET', path: '/', headers: '', body: '' });
  const [jar, setJar] = useState([]);
  const [alert, setAlert] = useState('');
  const [range, setRange] = useState({ from: '0', to: '20' });
  const [runs, setRuns] = useState(null);
  const [flag, setFlag] = useState('');
  const [wrong, setWrong] = useState(false);
  const [hints, setHints] = useState(0);
  const [visits, setVisits] = useState(0);

  const send = useCallback(async (r, { keepTab } = {}) => {
    const full = { method: 'GET', headers: {}, body: '', ...r };
    setAlert('');
    let answer;
    try { answer = await site.current.send(full); } catch (e) { answer = { status: 500, headers: { 'content-type': 'text/plain' }, body: `Internal error: ${e.message}`, path: full.path }; }
    setReq({ method: full.method, path: full.path, headers: headText(full.headers), body: full.body });
    setRes(answer);
    setAddr(answer.path);
    setJar(Object.entries(site.current.jar));
    setVisits((n) => n + 1);
    if (!keepTab) setTab('Page');
    return answer;
  }, []);

  useEffect(() => {
    site.current = openSite(mission.id);
    send({ path: site.current.start });
  }, [mission.id, send]);

  const resolve = (p) => { const u = new URL(p || '/', `https://staging.nibbl.test${res?.path || '/'}`); return u.pathname + u.search; };
  useEffect(() => {
    const on = (e) => {
      if (!frame.current || e.source !== frame.current.contentWindow || e.data?.ctf !== 1) return;
      const m = e.data;
      if (m.type === 'alert') { setAlert(String(m.msg)); return; }
      if (m.type === 'go') { send({ path: resolve(String(m.path)) }); return; }
      if (m.type === 'submit') {
        const body = new URLSearchParams(m.data).toString();
        if (m.method === 'GET') send({ path: `${resolve(String(m.action)).split('?')[0]}?${body}` });
        else send({ method: m.method, path: resolve(String(m.action)), headers: { 'content-type': 'application/x-www-form-urlencoded' }, body });
      }
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  });

  const saveCookies = (list) => {
    for (const k of Object.keys(site.current.jar)) delete site.current.jar[k];
    list.filter(([k]) => k.trim()).forEach(([k, v]) => { site.current.jar[k.trim()] = v; });
    setJar(list);
  };
  const repeat = async () => {
    const width = range.from.length;
    const from = Number(range.from);
    const to = Math.min(Number(range.to), from + 999);
    const rows = [];
    for (let n = from; n <= to; n++) {
      const text = String(n).padStart(width, '0');
      const fill = (s) => s.replaceAll('{n}', text);
      const a = await site.current.send({ method: req.method, path: fill(req.path), headers: parseHeaders(req.headers), body: fill(req.body) });
      rows.push({ n: text, status: a.status, size: a.body.length, a });
    }
    setJar(Object.entries(site.current.jar));
    // The interesting answers are the ones that differ from the most common one.
    const count = {};
    rows.forEach((r) => { const k = `${r.status}/${r.size}`; count[k] = (count[k] || 0) + 1; });
    const common = Object.entries(count).sort((x, y) => y[1] - x[1])[0]?.[0];
    setRuns(rows.map((r) => ({ ...r, odd: rows.length > 2 && `${r.status}/${r.size}` !== common })));
  };
  const submit = (e) => {
    e.preventDefault();
    if (flag.trim() === mission.flag) { setWrong(false); onWin(out.current); } else { setWrong(true); react('sad', e.currentTarget, 'Not the flag. Keep digging!'); }
  };
  const cookie = (site.current?.secretCookie || jar.map(([k, v]) => `${k}=${v}`).join('; '));
  const TABS = ['Page', 'Source', 'Response', 'Request', 'Cookies', 'Decoder'];

  return (
    <div className="mission ctf">
      <section className="brief" aria-label="Instructions">
        <h4>Your target</h4>
        <p className="goal">{mission.goal}</p>
        <Md text={mission.learn} />
        <form className="flag" onSubmit={submit}>
          <label htmlFor="flag">🚩 Found it?</label>
          <div><input id="flag" type="text" placeholder="NIBBL{...}" autoComplete="off" spellCheck="false" value={flag} onChange={(e) => { setFlag(e.target.value); setWrong(false); }} /><button className="btn">Send flag</button></div>
          {wrong && <p className="badtext" role="alert">Not the flag. It looks like NIBBL{'{some_words}'}.</p>}
        </form>
        {hints > 0 && <ol className="hints">{mission.hints.slice(0, hints).map((h) => <li key={h}><Md text={h} /></li>)}</ol>}
        {hints < mission.hints.length && !done && <button className="btn ghost small" onClick={() => setHints(hints + 1)}>{hints ? 'Another hint' : 'Give me a hint'}</button>}
        <div ref={out} aria-live="polite">{children}</div>
      </section>
      <section className="work rig" aria-label="Browser and tools">
        <form className="browser" onSubmit={(e) => { e.preventDefault(); send({ path: addr.startsWith('/') ? addr : `/${addr}` }); }}>
          <span aria-hidden="true">🔒 staging.nibbl.test</span>
          <input type="text" aria-label="Address bar" value={addr} spellCheck="false" autoCapitalize="off" onChange={(e) => setAddr(e.target.value)} />
          <button className="btn small">Go</button>
        </form>
        <div className="tabs" role="tablist">{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t}</button>)}</div>
        {res && <iframe key={visits} ref={frame} hidden={tab !== 'Page'} className="site" title="Nibbl Staging" sandbox="allow-scripts allow-forms" srcDoc={frameHtml(res, cookie)} />}
        {alert && <div className="win popup" role="alertdialog" aria-label="Alert from the page"><b>The page says:</b> <code>{alert}</code> <button className="btn small" onClick={() => setAlert('')}>OK</button></div>}
        {res && tab === 'Source' && <pre className="http source">{res.body}</pre>}
        {res && tab === 'Response' && <pre className="http">{`HTTP ${res.status}\n${headText(res.headers)}\n\n${res.body}`}</pre>}
        {tab === 'Request' && (
          <div className="tool">
            <div className="line"><select aria-label="Method" value={req.method} onChange={(e) => setReq({ ...req, method: e.target.value })}>{['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => <option key={m}>{m}</option>)}</select><input type="text" aria-label="Path" value={req.path} onChange={(e) => setReq({ ...req, path: e.target.value })} /></div>
            <label><span>Headers</span><textarea rows={2} value={req.headers} placeholder="content-type: application/json" onChange={(e) => setReq({ ...req, headers: e.target.value })} /></label>
            <label><span>Body</span><textarea rows={3} value={req.body} onChange={(e) => setReq({ ...req, body: e.target.value })} /></label>
            <button className="btn" onClick={() => send({ method: req.method, path: req.path, headers: parseHeaders(req.headers), body: req.body }, { keepTab: true })}>Send</button>
            {visits > 0 && res && <pre className="http">{`HTTP ${res.status}\n\n${res.body.slice(0, 1500)}`}</pre>}
            <details><summary>Repeat with numbers</summary>
              <p className="note">Write <code>{'{n}'}</code> in the path or the body. It becomes every number in the range.</p>
              <div className="line"><label>From <input type="text" inputMode="numeric" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value.replace(/\D/g, '') })} /></label><label>to <input type="text" inputMode="numeric" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value.replace(/\D/g, '') })} /></label><button className="btn small" disabled={!/\{n\}/.test(req.path + req.body)} onClick={repeat}>Repeat</button></div>
              {runs && <ul className="runs">{[...runs].sort((a, b) => b.odd - a.odd).slice(0, 40).map((r) => <li key={r.n} className={r.odd ? 'odd' : undefined}><button onClick={() => { setRes({ ...r.a }); setVisits(visits + 1); setTab('Page'); }}>{r.n}</button> <span>HTTP {r.status}, {r.size} characters</span></li>)}</ul>}
            </details>
          </div>
        )}
        {tab === 'Cookies' && (
          <div className="tool">
            {jar.length === 0 && <p className="note">This site has not set any cookies.</p>}
            {jar.map(([k, v], i) => <label key={i}><span>{k}</span><textarea rows={2} aria-label={`Cookie ${k}`} value={v} onChange={(e) => saveCookies(jar.map((x, n) => (n === i ? [k, e.target.value] : x)))} /></label>)}
            {jar.length > 0 && <button className="btn" onClick={() => send({ path: res.path })}>Reload with these cookies</button>}
          </div>
        )}
        <div hidden={tab !== 'Decoder'}><Decoder /></div>
      </section>
    </div>
  );
}
