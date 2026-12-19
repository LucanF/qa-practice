import { useEffect, useState } from 'react';
import Home from './components/Home.jsx';
import Quiz from './components/Quiz.jsx';
import Cards from './components/Cards.jsx';
import ApiLab from './components/ApiLab.jsx';
import TerminalLab from './components/TerminalLab.jsx';
import Owasp from './components/Owasp.jsx';
import Stats from './components/Stats.jsx';
import Account from './components/Account.jsx';

const ROUTES = [
  { path: 'home', label: 'Home' },
  { path: 'exam', label: 'Exam' },
  { path: 'study', label: 'Study' },
  { path: 'interview', label: 'Interview Qs' },
  { path: 'api-lab', label: 'API Lab' },
  { path: 'owasp', label: 'OWASP Top 10' },
  { path: 'terminal', label: 'Terminal Lab' },
  { path: 'stats', label: 'Stats' },
];

function currentRoute() {
  const r = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  return ROUTES.some((x) => x.path === r) || r === 'mistakes' ? r : 'home';
}

export default function App() {
  const [route, setRoute] = useState(currentRoute);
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
  else if (route === 'stats') page = <Stats />;
  else page = <Home />;

  return (
    <>
      <a className="skip" href="#content">Skip to content</a>
      <header className="top">
        <div className="wrap">
          <div>
            <h1><a href="#/home">QA Practice</a></h1>
            <p>Free, open-source practice for software testers</p>
          </div>
          <nav className="main" aria-label="Main">
            {ROUTES.map((r) => (
              <a key={r.path} href={`#/${r.path}`} aria-current={route === r.path || (route === 'mistakes' && r.path === 'study') ? 'page' : undefined}>
                {r.label}
              </a>
            ))}
          </nav>
          <Account />
        </div>
      </header>
      <main id="content">
        <div className="wrap"><div className="page" key={route}>{page}</div></div>
      </main>
      <footer>
        <div className="wrap">
          <span>Original content, aligned with public ISTQB syllabi. Not affiliated with ISTQB®.</span>
          <span>
            <a href="https://github.com/LucanF/qa-practice">Source on GitHub</a> · MIT licence ·{' '}
            <a href="https://github.com/LucanF/qa-practice/blob/main/CONTRIBUTING.md">Add a question</a>
          </span>
        </div>
      </footer>
    </>
  );
}
