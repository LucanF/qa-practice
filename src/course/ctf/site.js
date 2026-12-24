// "Nibbl Staging": deliberately vulnerable pages that exist only in this browser tab. No request leaves the page.
import { openDb } from '../sql/engine.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const page = (title, body, nav = '') => `<!doctype html>
<html>
<head><title>${title}</title></head>
<body>
<header><b>Nibbl</b> <small>staging</small> ${nav}</header>
<main>
<h1>${title}</h1>
${body}
</main>
</body>
</html>`;
const html = (body, extra = {}) => ({ status: 200, headers: { 'content-type': 'text/html', ...extra.headers }, body, ...(extra.setCookie ? { setCookie: extra.setCookie } : {}), ...(extra.status ? { status: extra.status } : {}) });
const text = (body, status = 200) => ({ status, headers: { 'content-type': 'text/plain' }, body });
const json = (data, status = 200, setCookie) => ({ status, headers: { 'content-type': 'application/json' }, body: JSON.stringify(data, null, 2), ...(setCookie ? { setCookie } : {}) });
const notFound = () => html(page('404', '<p>This page does not exist.</p><p><a href="/">Home</a></p>'), { status: 404 });
const go = (path, setCookie) => ({ status: 302, headers: { location: path }, body: '', ...(setCookie ? { setCookie } : {}) });

export const b64 = (s) => btoa(unescape(encodeURIComponent(s)));
export const unb64 = (s) => decodeURIComponent(escape(atob(String(s).replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, ''))));
const url64 = (s) => b64(s).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const tryJson = (s) => { try { return JSON.parse(s); } catch { return null; } };
const readBody = (req) => ((req.headers['content-type'] || '').includes('json') ? tryJson(req.body || '{}') : Object.fromEntries(new URLSearchParams(req.body || '')));

/** Each site: { start, cookies?, handle(req, url) }. handle may be async. */
export const SITES = {
  'ctf-source': () => ({ start: '/', handle: (r, u) => (u.pathname === '/' ? html(page('Welcome', `<p>The new Nibbl site opens soon.</p>
<!-- TODO before go-live: remove the test note. NIBBL{always_read_the_source} -->
<p>Ask your employer for a card.</p>`)) : notFound()) }),

  'ctf-robots': () => ({ start: '/', handle: (r, u) => ({
    '/': () => html(page('Restaurants', '<p>Find a place for lunch.</p><p>Search engines love our site. We told them exactly where <b>not</b> to look.</p>')),
    '/robots.txt': () => text('User-agent: *\nDisallow: /basket\nDisallow: /staff-lounge-x7/\n'),
    '/staff-lounge-x7/': () => html(page('Staff lounge', '<p>How did you get here?</p><p><code>NIBBL{robots_is_not_a_lock}</code></p>')),
  }[u.pathname.replace(/x7$/, 'x7/')] || notFound)() }),

  'ctf-headers': () => ({ start: '/', handle: (r, u) => (u.pathname === '/' ? html(page('Status', '<p>All systems work. Nothing to see on this page.</p><p>Really. Nothing in the source either.</p>'), { headers: { server: 'nibbl-gateway/2.3.1', 'x-debug-note': 'NIBBL{headers_talk_too}', 'x-powered-by': 'Java 8' } }) : notFound()) }),

  'ctf-js': () => ({ start: '/', handle: (r, u) => ({
    '/': () => html(page('Card balance', '<p>Log in to see your balance.</p>\n<script src="/app.js"></' + 'script>')),
    '/app.js': () => text('// Nibbl web app\nconst API = "/api/v2";\nconst FEATURES = { darkMode: true };\n\n// old endpoint, still needed by the finance team (NIB-88)\n// const EXPORT = "/internal/export-2019.csv";\n\nfunction loadCard(id) { return fetch(API + "/cards/" + id); }\n'),
    '/internal/export-2019.csv': () => text('id;owner;note\n1;Ana;ok\n2;Bob;ok\n3;admin;NIBBL{old_endpoints_never_die}\n'),
  }[u.pathname] || notFound)() }),

  'ctf-cookie': () => ({ start: '/', cookies: { session: b64('{"user":"ana","role":"user"}') }, handle: (r, u) => {
    let s = null;
    try { s = JSON.parse(unb64(r.cookies.session)); } catch { /* broken cookie */ }
    if (!s) return html(page('Session broken', '<p>We could not read your session cookie.</p>'), { status: 400 });
    if (u.pathname === '/') return html(page(`Hi, ${esc(s.user)}`, `<p>Your role: <b>${esc(s.role)}</b></p><p><a href="/admin">Admin area</a></p>`));
    if (u.pathname === '/admin') return s.role === 'admin' ? html(page('Admin area', '<p>Welcome, boss.</p><p><code>NIBBL{never_trust_the_cookie}</code></p>')) : html(page('Admin area', `<p>403: you need the role admin. You are: ${esc(s.role)}.</p>`), { status: 403 });
    return notFound();
  } }),

  'ctf-idor': () => ({ start: '/statement?card=1007', handle: (r, u) => {
    if (u.pathname !== '/statement') return notFound();
    const id = Number(u.searchParams.get('card'));
    const people = { 1001: 'Carmen', 1002: 'Dan', 1003: 'Elena', 1004: 'Paul (CEO)', 1005: 'Gabi', 1006: 'Horia', 1007: 'Ana (you)', 1008: 'Ioana' };
    if (!people[id]) return html(page('Statement', '<p>No such card.</p>'), { status: 404 });
    return html(page(`Statement for card ${id}`, `<p>Owner: <b>${people[id]}</b></p><p>Last payment: ${20 + (id % 7) * 3} lei</p>${id === 1004 ? '<p>Private note: <code>NIBBL{change_the_number}</code></p>' : ''}`));
  } }),

  'ctf-price': () => ({ start: '/', handle: (r, u) => {
    if (u.pathname === '/') return html(page('Gift shop', `<p>Your balance: <b>10 lei</b></p>
<form action="/buy" method="POST">
  <p>Golden lunch box: 250 lei</p>
  <input type="hidden" name="item" value="golden-box">
  <input type="hidden" name="price" value="250">
  <button>Buy</button>
</form>`));
    if (u.pathname === '/buy' && r.method === 'POST') {
      const p = Number(readBody(r)?.price);
      if (Number.isNaN(p)) return html(page('Error', '<p>The price is missing.</p>'), { status: 400 });
      return p <= 10 ? html(page('Thank you!', `<p>You paid ${esc(p)} lei for the golden lunch box.</p><p>Inside: <code>NIBBL{the_server_sets_the_price}</code></p>`)) : html(page('Not enough money', `<p>You need ${esc(p)} lei. You have 10.</p>`), { status: 402 });
    }
    return notFound();
  } }),

  'ctf-negative': () => { let balance = 50; return { start: '/', handle: (r, u) => {
    if (u.pathname === '/transfer' && r.method === 'POST') {
      const n = Number(readBody(r)?.amount);
      if (Number.isNaN(n)) return html(page('Error', '<p>Amount must be a number.</p>'), { status: 400 });
      if (n > balance) return html(page('Refused', '<p>Not enough money. <a href="/">Back</a></p>'), { status: 409 });
      balance -= n;
      return go('/');
    }
    if (u.pathname !== '/') return notFound();
    return html(page('Send money to a friend', `<p>Your balance: <b>${balance} lei</b></p>${balance >= 1000 ? '<p>VIP customer! <code>NIBBL{minus_times_minus_is_plus}</code></p>' : '<p>Customers with 1000 lei or more become VIP.</p>'}
<form action="/transfer" method="POST">
  <label>To <input name="to" value="bob"></label>
  <label>Amount <input name="amount" value="10"></label>
  <button>Send</button>
</form>`));
  } }; },

  'ctf-coupon': () => { let total = 40; const used = new Set(); return { start: '/', handle: (r, u) => {
    let msg = '';
    if (u.pathname === '/coupon' && r.method === 'POST') {
      const code = String(readBody(r)?.code ?? '');
      if (code.trim().toUpperCase() !== 'LUNCH10') msg = 'Unknown coupon.';
      else if (used.has(code)) msg = 'You have already used this coupon.';
      else { used.add(code); total = Math.max(0, total - 10); msg = 'Coupon accepted: 10 lei off.'; }
    } else if (u.pathname !== '/') return notFound();
    return html(page('Your basket', `<p>Menu of the day: <b>${total} lei</b></p>${msg ? `<p>${msg}</p>` : ''}${total === 0 ? '<p>Lunch is free: <code>NIBBL{one_coupon_many_faces}</code></p>' : ''}
<form action="/coupon" method="POST"><label>Coupon <input name="code" value=""></label> <button>Apply</button></form><p><small>Today only: LUNCH10 gives 10 lei off. One use per customer.</small></p>`));
  } }; },

  'ctf-mass': () => { const me = { id: 7, name: 'Ana', role: 'user' }; return { start: '/', handle: (r, u) => {
    if (u.pathname === '/api/me') {
      if (r.method === 'GET') return json(me);
      if (r.method === 'PATCH') { const b = readBody(r); if (!b || typeof b !== 'object') return json({ error: 'body must be JSON' }, 400); Object.assign(me, b, { id: 7 }); return json(me); }
      return json({ error: 'use GET or PATCH' }, 405);
    }
    if (u.pathname === '/admin') return me.role === 'admin' ? html(page('Admin', '<p><code>NIBBL{only_accept_known_fields}</code></p>')) : html(page('Admin', '<p>403: admins only.</p>'), { status: 403 });
    if (u.pathname === '/') return html(page(`Profile of ${esc(me.name)}`, `<p>Role: ${esc(me.role)}</p><p>The app changes your name with this request:</p>
<pre>PATCH /api/me
Content-Type: application/json

{"name": "Ana"}</pre><p><a href="/api/me">GET /api/me</a> · <a href="/admin">/admin</a></p>`));
    return notFound();
  } }; },

  'ctf-sqli': () => { const db = openDb("CREATE TABLE users (id INTEGER, email TEXT, password TEXT, role TEXT); INSERT INTO users VALUES (1,'admin@nibbl.test','x9!kd02ls','admin'),(2,'ana@nibbl.test','lunch','user');"); return { start: '/', handle: async (r, u) => {
    let out = '';
    if (u.pathname === '/login' && r.method === 'POST') {
      const b = readBody(r) || {};
      const sql = `SELECT email, role FROM users WHERE email = '${b.email ?? ''}' AND password = '${b.password ?? ''}'`;
      try {
        const row = (await db).exec(sql)[0]?.values[0];
        if (row) return html(page(`Welcome, ${esc(row[0])}`, row[1] === 'admin' ? '<p><code>NIBBL{quotes_open_doors}</code></p>' : '<p>You are a normal user. The flag belongs to the admin.</p>'));
        out = '<p>Wrong email or password.</p>';
      } catch (e) { out = `<p>Database error: ${esc(e.message)}</p><pre>${esc(sql)}</pre>`; }
    } else if (u.pathname !== '/') return notFound();
    return html(page('Staff login', `${out}<form action="/login" method="POST"><label>Email <input name="email"></label><label>Password <input name="password"></label><button>Log in</button></form>`));
  } }; },

  'ctf-union': () => { const db = openDb("CREATE TABLE places (id INTEGER, name TEXT, city TEXT); INSERT INTO places VALUES (1,'Bistro Verde','Cluj'),(2,'Taco Loco','Cluj'),(3,'Zama','Iasi'); CREATE TABLE vault (id INTEGER, secret TEXT); INSERT INTO vault VALUES (1,'NIBBL{union_brings_it_all_out}');"); return { start: '/search?city=Cluj', handle: async (r, u) => {
    if (u.pathname !== '/search') return notFound();
    const city = u.searchParams.get('city') ?? '';
    const sql = `SELECT name, city FROM places WHERE city = '${city}'`;
    let out;
    try { const rows = (await db).exec(sql)[0]?.values || []; out = rows.length ? `<table><tr><th>Name</th><th>City</th></tr>${rows.map((x) => `<tr><td>${esc(x[0])}</td><td>${esc(x[1])}</td></tr>`).join('')}</table>` : '<p>No places.</p>'; } catch (e) { out = `<p>Database error: ${esc(e.message)}</p>`; }
    return html(page('Places by city', `<form action="/search"><label>City <input name="city" value="${esc(city)}"></label> <button>Search</button></form>${out}`));
  } }; },

  'ctf-xss': () => ({ start: '/search?q=soup', secretCookie: 'flag=NIBBL{your_input_is_my_code}', handle: (r, u) => (u.pathname === '/search' ? html(page('Search', `<form action="/search"><input name="q" value="${esc(u.searchParams.get('q') || '')}"> <button>Search</button></form>
<p>No results for: ${u.searchParams.get('q') || ''}</p>`)) : notFound()) }),

  'ctf-xss-filter': () => { const reviews = ['Great soup!']; return { start: '/', secretCookie: 'agent=maria; flag=NIBBL{blocklists_always_leak}', handle: (r, u) => {
    if (u.pathname === '/review' && r.method === 'POST') { reviews.push(String(readBody(r)?.text ?? '').replace(/<\/?script[^>]*>/gi, '')); return go('/'); }
    if (u.pathname !== '/') return notFound();
    return html(page('Reviews', `${reviews.map((x) => `<div class="review">${x}</div>`).join('\n')}
<form action="/review" method="POST"><label>Your review <input name="text"></label> <button>Post</button></form><p><small>For your safety we remove all script tags.</small></p>`));
  } }; },

  'ctf-path': () => ({ start: '/', handle: (r, u) => {
    if (u.pathname === '/') return html(page('Menus', '<ul><li><a href="/download?file=monday.txt">Monday</a></li><li><a href="/download?file=friday.txt">Friday</a></li></ul><p><small>Files are served from /srv/nibbl/menus/</small></p>'));
    if (u.pathname !== '/download') return notFound();
    const files = { '/srv/nibbl/menus/monday.txt': 'Monday: soup, salad', '/srv/nibbl/menus/friday.txt': 'Friday: fish, cake', '/srv/nibbl/config.env': 'DB_HOST=db.nibbl.test\nDB_USER=menu_reader\nAPP_KEY=NIBBL{dot_dot_slash}\n', '/etc/passwd': 'root:x:0:0:root:/root:/bin/sh\nnibbl:x:1000:1000:config lives in /srv/nibbl/config.env:/srv/nibbl:/bin/sh\n' };
    const parts = [];
    for (const p of `/srv/nibbl/menus/${u.searchParams.get('file') || ''}`.split('/')) { if (p === '..') parts.pop(); else if (p && p !== '.') parts.push(p); }
    const full = `/${parts.join('/')}`;
    return files[full] ? text(files[full]) : text(`File not found: ${full}`, 404);
  } }),

  'ctf-pin': () => ({ start: '/', handle: (r, u) => {
    if (u.pathname === '/unlock' && r.method === 'POST') return String(readBody(r)?.pin) === '0742' ? html(page('Unlocked', '<p><code>NIBBL{limit_the_attempts}</code></p>')) : html(page('Wrong PIN', '<p>Try again. <a href="/">Back</a></p>'), { status: 401 });
    return u.pathname === '/' ? html(page('Unlock the card', '<p>Card of Dan. Four digits.</p><form action="/unlock" method="POST"><input name="pin" value="0700"> <button>Unlock</button></form><p><small>Sticky note on Dan\'s screen: "PIN starts with 07, stop forgetting it!"</small></p>')) : notFound();
  } }),

  'ctf-reset': () => ({ start: '/', handle: (r, u) => {
    if (u.pathname === '/') return html(page('Forgot your password?', `<p>We sent this link to <b>ana@nibbl.test</b> (your mailbox):</p><p><a href="/reset?token=${encodeURIComponent(b64('ana@nibbl.test|2027-01-18'))}">Reset my password</a></p><p>The admin, <b>admin@nibbl.test</b>, asked for a link on the same day.</p>`));
    if (u.pathname !== '/reset') return notFound();
    let t = '';
    try { t = unb64(u.searchParams.get('token') || ''); } catch { /* not base64 */ }
    const [mail, day] = t.split('|');
    if (day !== '2027-01-18' || !['ana@nibbl.test', 'admin@nibbl.test'].includes(mail)) return html(page('Link not valid', '<p>This token is wrong or too old.</p>'), { status: 400 });
    return html(page('New password', mail.startsWith('admin') ? '<p>Hello admin. Your recovery code: <code>NIBBL{tokens_must_be_random}</code></p>' : '<p>Hello Ana. This is your own account.</p>'));
  } }),

  'ctf-jwt': () => ({ start: '/', cookies: { token: `${url64('{"alg":"HS256","typ":"JWT"}')}.${url64('{"sub":"ana","role":"user"}')}.c2lnbmVkLWJ5LW5pYmJs` }, handle: (r, u) => {
    const [h, p, sig] = String(r.cookies.token || '').split('.');
    let head; let load;
    try { head = JSON.parse(unb64(h)); load = JSON.parse(unb64(p)); } catch { return html(page('Bad token', '<p>The token cannot be read.</p>'), { status: 400 }); }
    const alg = String(head.alg).toLowerCase();
    const valid = alg === 'none' ? !sig : p === url64('{"sub":"ana","role":"user"}') && sig === 'c2lnbmVkLWJ5LW5pYmJs';
    if (!valid) return html(page('401', `<p>The signature does not match (algorithm: ${esc(head.alg)}).</p>`), { status: 401 });
    return html(page(`Hi, ${esc(load.sub)}`, load.role === 'admin' ? '<p><code>NIBBL{none_is_not_an_algorithm}</code></p>' : `<p>Role: ${esc(load.role)}. Admins see a flag here.</p><p><small>Log: accepted algorithms are HS256, none</small></p>`));
  } }),

  'ctf-logs': () => ({ start: '/', handle: (r, u) => (u.pathname === '/' ? html(page('Access log', `<p>Somebody stole a secret last night, piece by piece. Reconstruct it.</p><pre>${[
    '02:11:03 10.0.0.12 GET /menu 200', '02:11:09 10.0.0.31 GET /health 200', '02:11:40 185.9.2.7 GET /pixel.gif?n=2&amp;d=bG9nc19t 404', '02:12:02 10.0.0.12 GET /places 200', '02:12:05 185.9.2.7 GET /pixel.gif?n=1&amp;d=TklCQkx7 404', '02:12:31 10.0.0.31 GET /health 200', '02:12:44 185.9.2.7 GET /pixel.gif?n=4&amp;d=Y3JpbWV9 404', '02:13:10 10.0.0.12 GET /card/7 200', '02:13:12 185.9.2.7 GET /pixel.gif?n=3&amp;d=YWtlX2Ff 404', '02:14:00 10.0.0.31 GET /health 200',
  ].join('\n')}</pre>`)) : notFound()) }),

  'ctf-boss': () => ({ start: '/', cookies: {}, handle: (r, u) => {
    const say = (m, s = 401) => html(page('Control room login', `<p>${m}</p><p><a href="/">Back</a></p>`), { status: s });
    if (u.pathname === '/') return html(page('Control room login', '<form action="/login" method="POST"><label>User <input name="user"></label><label>Password <input name="password"></label><button>Log in</button></form>\n<!-- build 77, docs moved to /docs -->'));
    if (u.pathname === '/robots.txt') return text('User-agent: *\nDisallow: /docs\n');
    if (u.pathname === '/docs') return html(page('API docs', '<p><b>/api/v2/users</b>: needs an admin token.</p><p><del>/api/v1/users</del>: old version, replaced in 2025.</p>'));
    if (u.pathname === '/api/v2/users') return json({ error: 'unauthorized' }, 401);
    if (u.pathname === '/api/v1/users') return json([{ id: 1, user: 'maria', password: b64('spring-soup'), active: false }, { id: 2, user: 'control', password: b64('Three.Forks.81'), active: true }]);
    if (u.pathname === '/login' && r.method === 'POST') {
      const b = readBody(r) || {};
      if (b.user === 'maria' && b.password === 'spring-soup') return say('This account is switched off.', 403);
      if (b.user !== 'control' || b.password !== 'Three.Forks.81') return say('Wrong user or password.');
      return { ...html(page('One more step', '<p>We sent a code to your phone.</p><form action="/verify" method="POST"><label>Code <input name="code"></label><button>Verify</button></form>')), headers: { 'content-type': 'text/html', 'x-sms-debug': 'code=580213' }, setCookie: { step: b64('{"user":"control","verified":false}') } };
    }
    if (u.pathname === '/verify' && r.method === 'POST') return readBody(r)?.code === '580213' ? go('/control', { step: b64('{"user":"control","verified":true}') }) : say('Wrong code.');
    if (u.pathname === '/control') { let s = null; try { s = JSON.parse(unb64(r.cookies.step)); } catch { /* none */ } return s?.verified ? html(page('Control room', '<p>You own the building.</p><p><code>NIBBL{small_bugs_big_chain}</code></p>')) : say('Log in first.'); }
    return notFound();
  } }),
};

const lower = (h = {}) => Object.fromEntries(Object.entries(h).map(([k, v]) => [k.toLowerCase(), v]));

/** One visit = one site with its own cookie jar and history of requests. */
export function openSite(id) {
  const site = SITES[id]();
  const jar = { ...(site.cookies || {}) };
  const send = async (req, hops = 0) => {
    const u = new URL(req.path, 'https://staging.nibbl.test');
    const res = await site.handle({ method: 'GET', body: '', ...req, headers: lower(req.headers), cookies: { ...jar } }, u);
    Object.assign(jar, res.setCookie || {});
    if (res.status === 302 && hops < 3) return send({ method: 'GET', path: res.headers.location }, hops + 1);
    return { ...res, path: u.pathname + u.search };
  };
  return { start: site.start, jar, secretCookie: site.secretCookie || '', send };
}

const STYLE = `body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#23243a;background:#fff}header{background:#23243a;color:#fff;padding:8px 14px}main{padding:14px}h1{font-size:22px;margin:0 0 8px}input{font:inherit;padding:6px 8px;border:1px solid #999;border-radius:4px}label{display:block;margin:8px 0}button{font:inherit;font-weight:700;padding:6px 14px;border:0;border-radius:4px;background:#3b46c4;color:#fff;cursor:pointer}pre,code{background:#f0f0ea;padding:2px 6px;font-size:14px;white-space:pre-wrap;overflow-wrap:anywhere}pre{padding:10px}td,th{text-align:left;padding:4px 12px 4px 0}.review{border-bottom:1px solid #ddd;padding:6px 0}`;

/** Prepares a page for the sandboxed frame: no network, links and forms are reported to the parent. */
export function frameHtml(res, cookie) {
  if (!res.headers['content-type'].includes('html')) return `<style>${STYLE}</style><pre>${esc(res.body)}</pre>`;
  const bridge = `(()=>{const send=(m)=>parent.postMessage({ctf:1,...m},'*');
try{Object.defineProperty(document,'cookie',{get:()=>${JSON.stringify(cookie).replace(/</g, '\\u003c')},configurable:true})}catch(e){}
window.alert=window.confirm=window.prompt=(m)=>{send({type:'alert',msg:String(m)})};
addEventListener('click',(e)=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href');if(/^javascript:/i.test(h))return;e.preventDefault();send({type:'go',path:h})});
addEventListener('submit',(e)=>{e.preventDefault();const f=e.target;send({type:'submit',method:(f.getAttribute('method')||'GET').toUpperCase(),action:f.getAttribute('action')||'/',data:[...new FormData(f)].map(([k,v])=>[k,String(v)])})})})()`;
  return `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'"><style>${STYLE}</style><script>${bridge}</script>${res.body.replace(/<script src=[^>]*><\/script>/g, '')}`;
}
