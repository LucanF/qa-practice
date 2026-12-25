// The "Play" step: one small thing to touch per screen, before any real code. The rules are in kinds.js, the pictures in Views.jsx.
import { useEffect, useRef, useState } from 'react';
import { react } from '../../../lib/mascot.js';
import Md from '../../ui/Md.jsx';
import { KINDS } from './kinds.js';
import { VIEWS } from './Views.jsx';

const key = (id) => `qa-practice-play:${id}`;
const readAt = (id) => { try { return Number(localStorage.getItem(key(id))) || 0; } catch { return 0; } };
const saveAt = (id, n) => { try { localStorage.setItem(key(id), String(n)); } catch { /* storage full */ } };
const ALL = 99;
export const playedAll = (id) => readAt(id) === ALL;
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const BEAT = 650;

function Screen({ s, first, last, end, onNext }) {
  const kind = KINDS[s.kind];
  // run kinds keep an answer in value; tap kinds count the right taps in it.
  const [value, setValue] = useState(() => (kind.tap ? 0 : kind.start?.(s)));
  const [phase, setPhase] = useState(kind.done ? 'ok' : 'ask'); // ask | run | bad | ok
  const [beat, setBeat] = useState(0);
  const [say, setSay] = useState('');
  const [miss, setMiss] = useState({ n: 0, on: null });
  const next = useRef(null);
  const head = useRef(null);

  useEffect(() => {
    head.current?.focus({ preventScroll: true });
    // On a page that scrolls, the next screen starts at its top.
    const page = head.current?.closest('.mission-play');
    if (page && !first) page.scrollIntoView();
  }, []);
  const verdict = (r) => {
    setSay(r.say || '');
    setPhase(r.ok ? 'ok' : 'bad');
    if (!r.ok) setMiss((m) => ({ ...m, n: m.n + 1 }));
    react(r.ok ? 'happy' : 'think', null, r.ok ? undefined : '');
    if (r.ok) setTimeout(() => next.current?.focus({ preventScroll: true }), 60);
  };
  useEffect(() => {
    if (phase !== 'run') return undefined;
    const beats = kind.beats(s, value);
    if (beat >= beats) { const t = setTimeout(() => verdict(kind.grade(s, value)), beats && !calm() ? 350 : 0); return () => clearTimeout(t); }
    const t = setTimeout(() => setBeat((b) => b + 1), calm() ? 0 : beat ? Math.min(BEAT, 3000 / beats) : 150);
    return () => clearTimeout(t);
  }, [phase, beat]); // eslint-disable-line

  const set = (v) => { setValue(v); setBeat(0); setSay(''); setPhase('ask'); };
  const act = (x) => {
    if (phase === 'run' || phase === 'ok') return;
    if (!kind.tap) { set(kind.change(s, value, x)); return; }
    const r = kind.react(s, value, x);
    if (!r.ok) { setMiss((m) => ({ ...m, on: x })); verdict(r); return; }
    const n = value + 1;
    setValue(n);
    setMiss((m) => ({ ...m, on: null }));
    if (n === kind.size(s)) verdict({ ok: true, say: s.why || r.say });
    else { setSay(r.say || ''); setPhase('ask'); }
  };
  const run = () => { setSay(''); setBeat(0); setPhase('run'); };
  const showMe = () => { if (kind.tap) act(kind.right(s, value)); else { setValue(kind.solve(s)); run(); } };
  const View = VIEWS[s.kind];

  return (
    <div className="play-screen" data-kind={s.kind} data-phase={phase} data-testid="play-screen">
      <div className="play-body">
        <h3 ref={head} tabIndex={-1}>{s.title}</h3>
        {s.say && <Md text={s.say} />}
        <View s={s} value={value} beat={beat} phase={phase} missed={phase === 'bad' ? miss.on : null} act={act} />
      </div>
      <div className={`play-foot is-${phase}`}>
        <div className="play-say" aria-live="polite" data-testid="play-say">{say && <><strong>{phase === 'ok' ? 'Yes!' : phase === 'bad' ? 'Not yet.' : ''}</strong> <Md text={say} /></>}</div>
        <div className="actions">
          {phase !== 'ok' && miss.n >= 2 && <button className="btn ghost small" disabled={phase === 'run'} onClick={showMe}>Show me</button>}
          {phase === 'ok' ? <button ref={next} className="btn" onClick={onNext}>{last ? end : 'Continue'}</button>
            : !kind.tap && <button className="btn go" disabled={phase === 'run' || !kind.ready(s, value)} onClick={run}>{phase === 'run' ? 'Running…' : `${kind.button}${phase === 'bad' ? ' again' : ''}`}</button>}
        </div>
      </div>
    </div>
  );
}

export default function Play({ id, screens, onDone, end = 'Now in real Java' }) {
  const [at, setAt] = useState(() => { const n = readAt(id); return n < screens.length ? n : 0; });
  const [far, setFar] = useState(() => Math.min(readAt(id), screens.length - 1));
  const go = (n) => { setAt(n); setFar((f) => Math.max(f, n)); if (!playedAll(id)) saveAt(id, Math.max(n, far)); };
  const leave = () => { saveAt(id, ALL); onDone(); };
  return (
    <div className="play" data-testid="play">
      <div className="play-top">
        <ol aria-label={`Screen ${at + 1} of ${screens.length}`}>
          {screens.map((s, i) => <li key={s.title}><button disabled={i > far} aria-current={i === at ? 'step' : undefined} className={i < at || i < far ? 'done' : undefined} aria-label={`Screen ${i + 1}: ${s.title}`} onClick={() => go(i)} /></li>)}
        </ol>
        <button className="linklike" onClick={leave}>Skip to the code</button>
      </div>
      <Screen key={at} s={screens[at]} first={at === 0} last={at === screens.length - 1} end={end} onNext={() => (at === screens.length - 1 ? leave() : go(at + 1))} />
    </div>
  );
}
