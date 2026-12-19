import top10 from '../../content/owasp/top10.json';
import { QUESTIONS } from '../lib/content.js';
import { useProgress } from '../lib/progress.js';
import OwaspGames from './OwaspGames.jsx';

const RESOURCES = [
  { name: 'OWASP Top 10:2025 (official)', url: top10.source, note: 'The list itself, with data, examples and prevention advice for every category.' },
  { name: 'OWASP Web Security Testing Guide (WSTG)', url: 'https://owasp.org/www-project-web-security-testing-guide/', note: 'The detailed "how to test" handbook behind every category.' },
  { name: 'OWASP Cheat Sheet Series', url: 'https://cheatsheetseries.owasp.org/', note: 'Short, practical pages on topics like authentication, XSS and session handling.' },
  { name: 'PortSwigger Web Security Academy', url: 'https://portswigger.net/web-security', note: 'Free interactive labs for access control, injection, XSS, SSRF and more.' },
  { name: 'OWASP Juice Shop', url: 'https://owasp.org/www-project-juice-shop/', note: 'A deliberately insecure shop to practise on safely.' },
  { name: 'ZAP', url: 'https://www.zaproxy.org/', note: 'A free proxy and scanner for inspecting and attacking your own test environments.' },
];

export default function Owasp() {
  const p = useProgress();
  const qs = QUESTIONS.filter((q) => q.category === 'OWASP Top 10 (2025)');
  const right = qs.filter((q) => p.seen[q.id] && p.wrong[q.id] !== 1).length;

  return (
    <>
      <h2>OWASP Top 10 ({top10.edition})</h2>
      <p className="lead">
        The OWASP Top 10 is the best-known list of the most critical security risks in web applications, built from data on
        real vulnerabilities. Testers don&apos;t need to be hackers to use it. Most of these bugs are found with the same habits
        you already have: change an id, send unexpected input, log in as the wrong user, and ask &quot;what if?&quot;.
      </p>
      <div className="card" style={{ marginBottom: 18 }}>
        <h3 style={{ marginBottom: 6 }}>Why it matters for web testing</h3>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>These are the bugs attackers look for first, and they are behind most real breaches and data leaks.</li>
          <li>Many are functional bugs in disguise (a missing permission check, a bad error path), so they belong in everyday testing, not only in a yearly pen test.</li>
          <li>Finding them before release is far cheaper than fixing a breach, a fine or lost trust afterwards.</li>
          <li>Interviewers often ask about it, and teams, clients and standards such as PCI DSS refer to it.</li>
        </ul>
        <p style={{ margin: '14px 0 0' }}>
          <a className="btn" href="#/study">Practise {qs.length} OWASP questions</a>{' '}
          <span className="note">Pick &quot;OWASP Top 10 (2025)&quot; as the topic. You have {right}/{qs.length} right so far.</span>
        </p>
      </div>

      <OwaspGames />

      <h3 style={{ margin: '28px 0 8px' }}>The 10 risks</h3>
      <div className="cases">
        {top10.items.map((it) => (
          <details className="case owasp" key={it.id}>
            <summary>
              <span className="st">{it.id}</span>
              <b>{it.title}</b>
            </summary>
            <div className="case-body">
              <p style={{ margin: 0 }}>{it.what}</p>
              <div>
                <b>How a tester checks it</b>
                <ul style={{ margin: '6px 0 0', paddingLeft: 20 }}>
                  {it.test.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
              <a href={it.url} target="_blank" rel="noreferrer">Read {it.id}:{top10.edition} on owasp.org</a>
            </div>
          </details>
        ))}
      </div>

      <h3 style={{ margin: '28px 0 8px' }}>Resources</h3>
      <ul className="res">
        {RESOURCES.map((r) => (
          <li key={r.url}>
            <a href={r.url} target="_blank" rel="noreferrer">{r.name}</a> <span className="note">{r.note}</span>
          </li>
        ))}
      </ul>
      <p className="note">Only test applications you own or have permission to test.</p>
    </>
  );
}
