import { useEffect, useState } from 'react';
import { progress, useProgress } from '../lib/progress.js';
import { shuffle } from '../lib/util.js';

// Small, safe, simulated challenges. Nothing here talks to a real server.

function Win({ id, children }) {
  useEffect(() => progress.completeLab(id), [id]);
  return <div className="win" role="status">🎉 {children}</div>;
}

// ---- A01: change the id in the URL ----
const ORDERS = {
  1041: { owner: 'alice', text: 'Order #1041 · Alice · 1× USB-C cable · €9.99' },
  1042: { owner: 'alice', text: 'Order #1042 · Alice · 2× Coffee beans · €24.00' },
  1043: { owner: 'bob', text: 'Order #1043 · Bob Martin · 1× Laptop · €1,299 · Ships to 12 Elm St' },
};
function IdorGame() {
  const [url, setUrl] = useState('/account/orders/1042');
  const [page, setPage] = useState(ORDERS[1042].text);
  const [won, setWon] = useState(false);
  const [fixed, setFixed] = useState(false);
  const go = (e) => {
    e.preventDefault();
    const m = url.match(/^\/account\/orders\/(\d+)\/?$/);
    const o = m && ORDERS[m[1]];
    if (!o) return setPage('404 Not Found');
    if (o.owner !== 'alice' && fixed) return setPage('403 Forbidden: this order belongs to another customer.');
    setPage(o.text);
    if (o.owner !== 'alice') setWon(true);
  };
  return (
    <div className="game">
      <p>You are logged in as <b>Alice</b>. Your order page is open below. Can you see an order that isn&apos;t yours?</p>
      <form className="browser" onSubmit={go}>
        <span aria-hidden="true">🔒 shoplite.test</span>
        <input aria-label="Address bar" value={url} onChange={(e) => setUrl(e.target.value)} />
        <button className="btn small">Go</button>
      </form>
      <div className="viewport" data-testid="idor-page">{page}</div>
      {won && (
        <Win id="owasp-game-idor">
          You found <b>A01 Broken Access Control</b> (an IDOR). The server only checked that you were logged in, not that the order was yours.
          <label className="toggle"><input type="checkbox" checked={fixed} onChange={(e) => setFixed(e.target.checked)} /> Apply the fix: check the order owner on the server, then try again.</label>
        </Win>
      )}
    </div>
  );
}

// ---- A05: SQL injection in a login form ----
function SqliGame() {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [result, setResult] = useState(null);
  const [safe, setSafe] = useState(false);
  const query = safe
    ? "SELECT * FROM users WHERE email = ? AND password_hash = ?   -- values sent separately"
    : `SELECT * FROM users WHERE email = '${user}' AND password = '${pass}'`;
  const login = (e) => {
    e.preventDefault();
    if (safe) return setResult({ ok: false, text: 'Login failed. The input was treated as plain text, not SQL.' });
    // Simulated SQL: a quote that closes the string followed by an always-true OR, or a comment, bypasses the check.
    const injected = /'\s*or\s*'?\d+'?\s*=\s*'?\d+|'\s*or\s*'[^']*'\s*=\s*'|'\s*(--|#)/i.test(user + "'" + pass);
    if (injected) setResult({ ok: true, text: 'Welcome back, admin@shoplite.test! (first user in the table)' });
    else if (user.includes("'") || pass.includes("'")) setResult({ ok: false, text: 'ERROR 1064: You have an error in your SQL syntax near \'' + (user + pass).slice(0, 20) + "'" });
    else setResult({ ok: false, text: 'Login failed.' });
  };
  return (
    <div className="game">
      <p>This login builds its SQL query by gluing your input into a string. Log in <b>without knowing any password</b>. Watch the query change as you type.</p>
      <form className="mini-form" onSubmit={login}>
        <input aria-label="Email" placeholder="Email" value={user} onChange={(e) => setUser(e.target.value)} autoComplete="off" />
        <input aria-label="Password" placeholder="Password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="off" />
        <button className="btn small">Log in</button>
      </form>
      <pre className="http" data-testid="sqli-query">{query}</pre>
      {result && <div className={result.ok ? 'viewport ok' : 'viewport'}>{result.text}</div>}
      {result?.ok && (
        <Win id="owasp-game-sqli">
          That&apos;s <b>A05 Injection</b>. Your quote closed the string and the rest became SQL. As a tester, a single <code>&apos;</code> that causes a database error is already a bug worth reporting.
          <label className="toggle"><input type="checkbox" checked={safe} onChange={(e) => { setSafe(e.target.checked); setResult(null); }} /> Apply the fix: parameterised queries, then try again.</label>
        </Win>
      )}
      {!result?.ok && <details className="note"><summary>Hint</summary>Try a single quote first. Then try ending the email with <code>&apos; OR &apos;1&apos;=&apos;1</code> or <code>&apos; --</code></details>}
    </div>
  );
}

// ---- A05: stored XSS in comments ----
const looksLikeScript = (s) => /<script\b|\bon[a-z]+\s*=|javascript:/i.test(s);
function XssGame() {
  const [text, setText] = useState('');
  const [comments, setComments] = useState([{ who: 'Maria', text: 'Great coffee, fast delivery!' }]);
  const [escaped, setEscaped] = useState(false);
  const [popped, setPopped] = useState(false);
  const post = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setComments([...comments, { who: 'You', text }]);
    if (!escaped && looksLikeScript(text)) setPopped(true);
    setText('');
  };
  return (
    <div className="game">
      <p>Product reviews are shown to every visitor. Post a review that makes the page <b>run your code</b> for everyone who opens it.</p>
      <div className="viewport">
        {comments.map((c, i) => (
          <div key={i} className="comment">
            <b>{c.who}:</b>{' '}
            {!escaped && looksLikeScript(c.text) ? <span className="ran">⚠ script ran in every visitor&apos;s browser</span> : <code>{c.text}</code>}
          </div>
        ))}
      </div>
      <form className="mini-form" onSubmit={post}>
        <input aria-label="Review" placeholder="Write a review…" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" />
        <button className="btn small">Post</button>
      </form>
      {popped && (
        <Win id="owasp-game-xss">
          Stored <b>XSS</b>, part of <b>A05 Injection</b>. Attackers use it to steal sessions or fake login forms for every visitor.
          <label className="toggle"><input type="checkbox" checked={escaped} onChange={(e) => setEscaped(e.target.checked)} /> Apply the fix: escape output, so HTML shows as plain text.</label>
        </Win>
      )}
      {!popped && <details className="note"><summary>Hint</summary>Try <code>&lt;script&gt;alert(1)&lt;/script&gt;</code> or <code>&lt;img src=x onerror=alert(1)&gt;</code></details>}
    </div>
  );
}

// ---- All categories: sort the bug reports ----
const REPORTS = [
  ['Changing /invoices/88 to /invoices/89 shows another company\'s invoice.', 'A01'],
  ['The production server shows a debug page with the full stack trace.', 'A02'],
  ['The app uses a library version with a known critical vulnerability, and nobody knows which apps include it.', 'A03'],
  ['Password reset tokens are sent in the URL over plain HTTP.', 'A04'],
  ['Typing O\'Brien in the search box returns a SQL error.', 'A05'],
  ['A gift card can be redeemed any number of times, by design.', 'A06'],
  ['Unlimited wrong password attempts, with no lockout or delay.', 'A07'],
  ['The price is stored in a cookie and the server trusts it at checkout.', 'A08'],
  ['500 failed logins in a minute: nothing was logged and nobody was alerted.', 'A09'],
  ['When the permissions service times out, the app lets the request through.', 'A10'],
];
const NAMES = { A01: 'Broken Access Control', A02: 'Security Misconfiguration', A03: 'Supply Chain Failures', A04: 'Cryptographic Failures', A05: 'Injection', A06: 'Insecure Design', A07: 'Authentication Failures', A08: 'Software/Data Integrity', A09: 'Logging & Alerting', A10: 'Exceptional Conditions' };
function SorterGame() {
  const [deck, setDeck] = useState(() => shuffle(REPORTS));
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const done = i >= deck.length;
  const pick = (id) => {
    if (feedback) return;
    const right = deck[i][1] === id;
    setScore(score + (right ? 1 : 0));
    setStreak(right ? streak + 1 : 0);
    setFeedback({ right, answer: deck[i][1] });
  };
  const next = () => { setFeedback(null); setI(i + 1); };
  const again = () => { setDeck(shuffle(REPORTS)); setI(0); setScore(0); setStreak(0); setFeedback(null); };
  if (done) {
    return (
      <div className="game">
        <p className="big">{score}/{deck.length} bug reports sorted correctly.</p>
        {score >= 8 ? <Win id="owasp-game-sorter">Triage pro! You can map real bugs to the OWASP Top 10.</Win> : <p>Get 8 or more to earn the badge.</p>}
        <button className="btn" onClick={again}>Play again</button>
      </div>
    );
  }
  return (
    <div className="game">
      <div className="meta"><span>Report {i + 1} of {deck.length}</span><span>Score {score}</span>{streak > 1 && <span className="tag">🔥 {streak} in a row</span>}</div>
      <p className="report">&ldquo;{deck[i][0]}&rdquo;</p>
      <div className="chips">
        {Object.keys(NAMES).map((id) => (
          <button key={id} className={'chip' + (feedback && id === feedback.answer ? ' ok' : '')} onClick={() => pick(id)} disabled={Boolean(feedback)}>
            <b>{id}</b> {NAMES[id]}
          </button>
        ))}
      </div>
      {feedback && (
        <div className="meta" style={{ marginTop: 12 }}>
          <b className={feedback.right ? 'good' : 'badtext'}>{feedback.right ? 'Correct!' : `Not quite: it's ${feedback.answer} ${NAMES[feedback.answer]}.`}</b>
          <button className="btn small" onClick={next}>Next</button>
        </div>
      )}
    </div>
  );
}

export const GAMES = [
  { id: 'owasp-game-idor', title: 'Peek at the order', tag: 'A01', Comp: IdorGame },
  { id: 'owasp-game-sqli', title: 'Log in without a password', tag: 'A05', Comp: SqliGame },
  { id: 'owasp-game-xss', title: 'Hijack the reviews', tag: 'A05', Comp: XssGame },
  { id: 'owasp-game-sorter', title: 'Triage the bug reports', tag: 'All', Comp: SorterGame },
];

export default function OwaspGames() {
  const p = useProgress();
  const [active, setActive] = useState(GAMES[0].id);
  const game = GAMES.find((g) => g.id === active);
  const won = GAMES.filter((g) => p.labs?.[g.id]).length;
  return (
    <div className="card games">
      <div className="meta" style={{ justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0 }}>Play: break it to learn it</h3>
        <span>{won}/{GAMES.length} badges</span>
      </div>
      <div className="tabs" role="tablist">
        {GAMES.map((g) => (
          <button key={g.id} role="tab" aria-selected={g.id === active} onClick={() => setActive(g.id)}>
            {p.labs?.[g.id] ? '✓ ' : ''}{g.title} <span className="tag">{g.tag}</span>
          </button>
        ))}
      </div>
      <game.Comp key={game.id} />
      <p className="note">Everything here is simulated in your browser. Only try these techniques on apps you&apos;re allowed to test.</p>
    </div>
  );
}
