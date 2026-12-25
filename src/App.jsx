import { useEffect, useRef, useState } from 'react';
import Home from './components/Home.jsx';
import Quiz from './components/Quiz.jsx';
import Cards from './components/Cards.jsx';
import ApiLab from './components/ApiLab.jsx';
import TerminalLab from './components/TerminalLab.jsx';
import Owasp from './components/Owasp.jsx';
import Profile from './components/Profile.jsx';
import { TRACKS, trackById } from './course/tracks.js';
import MissionPage from './course/ui/MissionPage.jsx';
import TrackPage from './course/ui/TrackPage.jsx';
import CourseMap from './course/ui/CourseMap.jsx';
import Playground from './course/ui/Playground.jsx';
import Verify from './course/ui/Verify.jsx';
import Workspace from './course/code/ui/Workspace.jsx';
import Checkup from './course/healer/Checkup.jsx';
import Night, { NightMap } from './games/night/Night.jsx';
import Lineup, { LineupMap } from './games/lineup/Lineup.jsx';
import Defense, { DefenseMap } from './games/defense/Defense.jsx';
import { GAMES } from './games/index.js';
import Consent from './components/Consent.jsx';
import { Privacy, Terms } from './components/Legal.jsx';
import { useFocus } from './course/ui/focus.js';
import { useAccount } from './lib/sync.js';
import Mascot, { useMascotHidden } from './components/Mascot.jsx';

const PLAY = { night: [Night, NightMap], lineup: [Lineup, LineupMap], defense: [Defense, DefenseMap] };
const ROUTES = [
  { path: 'home', label: 'Home' },
  { path: 'map', label: 'Course map', group: 'Learn' },
  ...TRACKS.map((t) => ({ path: t.id, label: `${t.icon} ${t.name}`, group: 'Learn' })),
  ...GAMES.map((g) => ({ path: g.id, label: `${g.icon} ${g.name}`, group: 'Games' })),
  { path: 'exam', label: 'Exam', group: 'Practice' },
  { path: 'study', label: 'Study', group: 'Practice' },
  { path: 'interview', label: 'Interview Qs', group: 'Practice' },
  { path: 'owasp', label: 'OWASP Top 10', group: 'Labs' },
  { path: 'api-lab', label: 'API Lab', group: 'Labs' },
  { path: 'terminal', label: 'Terminal Lab', group: 'Labs' },
  { path: 'profile', label: 'Profile' },
];

function Menu({ name, items, route }) {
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
  const active = items.some((r) => r.path === route || (route === 'mistakes' && r.path === 'study'));
  return (
    <div className="menu" ref={ref}>
      <button type="button" aria-expanded={open} aria-haspopup="true" className={active ? 'on' : undefined} onClick={() => setOpen(!open)}>
        {name} <span aria-hidden="true">▾</span>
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
  const [r, sub = '', extra = ''] = window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/');
  if (r === 'stats') return { route: 'profile', sub: '' };
  return ROUTES.some((x) => x.path === r) || ['mistakes', 'verify', 'terms', 'privacy'].includes(r) ? { route: r, sub, extra } : { route: 'home', sub: '' };
}

export default function App() {
  const [{ route, sub, extra }, setRoute] = useState(currentRoute);
  const focus = useFocus();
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

  const track = trackById(route);
  const chapter = track?.chapters.find((c) => c.missions.some((m) => m.id === sub));
  const mission = chapter?.missions.find((m) => m.id === sub);
  const playground = route === 'java' && sub === 'playground';
  const game = GAMES.find((g) => g.id === route);
  const level = game?.levels.find((l) => l.id === sub);
  const [Level, Levels] = PLAY[game?.id] || [];
  const coding = (route === 'code' && Boolean(mission)) || Boolean(level);
  const small = sub === 'checkup' || ['cards', 'decision'].includes(mission?.kind);
  const quiet = focus && Boolean(mission);

  let page;
  if (playground) page = <Playground />;
  else if (route === 'code' && sub === 'checkup') page = <Checkup />;
  else if (level) page = <Level key={level.id} level={level} />;
  else if (game) page = <Levels />;
  else if (coding) page = <Workspace track={track} chapter={chapter} mission={mission} skip={extra === 'skip'} account={account} />;
  else if (mission) page = <MissionPage track={track} chapter={chapter} mission={mission} />;
  else if (track) page = <TrackPage track={track} account={account} />;
  else if (route === 'map') page = <CourseMap />;
  else if (route === 'verify') page = <Verify />;
  else if (route === 'exam') page = <Quiz key="exam" mode="exam" />;
  else if (route === 'study') page = <Quiz key="study" mode="study" />;
  else if (route === 'mistakes') page = <Quiz key="mistakes" mode="study" mistakesOnly />;
  else if (route === 'interview') page = <Cards />;
  else if (route === 'api-lab') page = <ApiLab />;
  else if (route === 'owasp') page = <Owasp />;
  else if (route === 'terminal') page = <TerminalLab />;
  else if (route === 'profile') page = <Profile account={account} />;
  else if (route === 'terms') page = <Terms />;
  else if (route === 'privacy') page = <Privacy />;
  else page = <Home />;

  return (
    <>
      <a className="skip" href="#content">Skip to content</a>
      <header className="top" hidden={quiet}>
        <div className="wrap">
          <div className="brand">
            <h1>
              <a href="#/home">
                <span className="visually-hidden">QA Practice</span>
                <span className="mark" aria-hidden="true">qa<em>practice</em></span>
              </a>
            </h1>
            <span className="tagline">Become a complete tester, one small win at a time</span>
          </div>
          <nav className="main" aria-label="Main">
            {ROUTES.filter((r) => !r.group || r === ROUTES.find((x) => x.group === r.group)).map((r) =>
              r.group ? (
                <Menu key={r.group} name={r.group} items={ROUTES.filter((x) => x.group === r.group)} route={route} />
              ) : (
              <a key={r.path} href={`#/${r.path}`} aria-current={route === r.path ? 'page' : undefined}>
                {r.path === 'profile' && account.user?.photoURL && <img className="nav-avatar" src={account.user.photoURL} alt="" referrerPolicy="no-referrer" />}
                {r.label}
              </a>
              ),
            )}
          </nav>
        </div>
      </header>
      <main id="content">
        <div className={coding ? 'wrap full' : small ? 'wrap narrow' : mission || playground ? 'wrap wide' : 'wrap'}><div className="page" key={`${route}/${sub}/${extra}`}>{page}</div></div>
      </main>
      {!quiet && !coding && <Mascot route={`${route}/${sub}`} corner={Boolean(mission) || playground} />}
      <footer hidden={quiet}>
        <div className="wrap">
          <span>Original content, aligned with public ISTQB syllabi. Not affiliated with ISTQB®.</span>
          <span>
            <a href="https://github.com/LucanF/qa-practice">Source on GitHub</a> · MIT licence ·{' '}
            <a href="https://github.com/LucanF/qa-practice/blob/main/CONTRIBUTING.md">Add a question</a> ·{' '}
            <a href="#/terms">Terms</a> · <a href="#/privacy">Privacy and cookies</a> ·{' '}
            <button type="button" className="linklike" onClick={toggleMascot}>{mascotHidden ? 'Show the spider' : 'Hide the spider'}</button>
          </span>
        </div>
      </footer>
      {account.asking && <Consent key={account.asking} kind={account.asking} onAgree={account.agree} onDecline={account.decline} />}
    </>
  );
}
