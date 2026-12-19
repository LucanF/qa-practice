import { useEffect, useRef, useState } from 'react';
import Home from './components/Home.jsx';
import Quiz from './components/Quiz.jsx';
import Cards from './components/Cards.jsx';
import ApiLab from './components/ApiLab.jsx';
import TerminalLab from './components/TerminalLab.jsx';
import Owasp from './components/Owasp.jsx';
import Profile from './components/Profile.jsx';
import { useAccount } from './lib/sync.js';
import Mascot, { useMascotHidden } from './components/Mascot.jsx';

const ROUTES = [
  { path: 'home', label: 'Home' },
  { path: 'exam', label: 'Exam' },
  { path: 'study', label: 'Study' },
  { path: 'interview', label: 'Interview Qs' },
  { path: 'owasp', label: 'OWASP Top 10' },
  { path: 'api-lab', label: 'API Lab', group: 'Labs' },
  { path: 'terminal', label: 'Terminal Lab', group: 'Labs' },
  { path: 'profile', label: 'Profile' },
];

function LabsMenu({ items, route }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => setOpen(false), [route]);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);
  const active = items.some((r) => r.path === route);
  return (
    <div className="menu" ref={ref}>
      <button type="button" aria-expanded={open} aria-haspopup="true" className={active ? 'on' : undefined} onClick={() => setOpen(!open)}>
        Labs <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="menu-list">
          {items.map((r) => (
            <a key={r.path} href={`#/${r.path}`} aria-current={route === r.path ? 'page' : undefined}>
              {r.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function currentRoute() {
  const r = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  if (r === 'stats') return 'profile';
  return ROUTES.some((x) => x.path === r) || r === 'mistakes' ? r : 'home';
}

export default function App() {
  const [route, setRoute] = useState(currentRoute);
  // One account hook for the whole app: it restores sign-in and keeps progress syncing on every page.
  const account = useAccount();
  const [mascotHidden, toggleMascot] = useMascotHidden();
  useEffect(() => {
    const onHash = () => {
      setRoute(currentRoute());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  let page;
  if (route === 'exam') page = <Quiz key="exam" mode="exam" />;
  else if (route === 'study') page = <Quiz key="study" mode="study" />;
  else if (route === 'mistakes') page = <Quiz key="mistakes" mode="study" mistakesOnly />;
  else if (route === 'interview') page = <Cards />;
  else if (route === 'api-lab') page = <ApiLab />;
  else if (route === 'owasp') page = <Owasp />;
  else if (route === 'terminal') page = <TerminalLab />;
  else if (route === 'profile') page = <Profile account={account} />;
  else page = <Home />;

  return (
    <>
      <a className="skip" href="#content">Skip to content</a>
      <header className="top">
        <div className="wrap">
          <div className="brand">
            <h1>
              <a href="#/home">
                <span className="visually-hidden">QA Practice</span>
                <span className="mark" aria-hidden="true">qa<em>practice</em></span>
              </a>
            </h1>
            <span className="tagline">Bug hunting drills for testers</span>
          </div>
          <nav className="main" aria-label="Main">
            {ROUTES.filter((r) => !r.group || r === ROUTES.find((x) => x.group === r.group)).map((r) =>
              r.group ? (
                <LabsMenu key={r.group} items={ROUTES.filter((x) => x.group === r.group)} route={route} />
              ) : (
              <a key={r.path} href={`#/${r.path}`} aria-current={route === r.path || (route === 'mistakes' && r.path === 'study') ? 'page' : undefined}>
                {r.path === 'profile' && account.user?.photoURL && <img className="nav-avatar" src={account.user.photoURL} alt="" referrerPolicy="no-referrer" />}
                {r.label}
              </a>
              ),
            )}
          </nav>
        </div>
      </header>
      <main id="content">
        <div className="wrap"><div className="page" key={route}>{page}</div></div>
      </main>
      <Mascot route={route} />
      <footer>
        <div className="wrap">
          <span>Original content, aligned with public ISTQB syllabi. Not affiliated with ISTQB®.</span>
          <span>
            <a href="https://github.com/LucanF/qa-practice">Source on GitHub</a> · MIT licence ·{' '}
            <a href="https://github.com/LucanF/qa-practice/blob/main/CONTRIBUTING.md">Add a question</a> ·{' '}
            <button type="button" className="linklike" onClick={toggleMascot}>{mascotHidden ? 'Show the spider' : 'Hide the spider'}</button>
          </span>
        </div>
      </footer>
    </>
  );
}
