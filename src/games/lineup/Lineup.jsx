// "The Lineup": twelve suspects, a few clues, and one SQL query. Whoever the query does not return steps out of the light.
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { progress, useProgress } from '../../lib/progress.js';
import Md from '../../course/ui/Md.jsx';
import { explainError } from '../../course/ui/explain.js';
import { GameMap, Help, Stars, calm, readDraft, saveDraft, small, starsOf } from '../kit.jsx';
import { setSound, sound, soundOn } from '../night/sound.js';
import Person from './Person.jsx';
import { CITIES, GAME, LEVELS, filesOf, peopleIn } from './levels.js';
import { play } from './play.js';

const Editor = lazy(() => import('../../course/ui/Editor.jsx'));
const BEAT = 130;
const SHORT = 105; // the floor of the picture, in cm

export const LineupMap = () => <GameMap game={GAME} levels={LEVELS} note="two for the thief, one more without a hint.">Somebody did it. Twelve people stand in the light, and you have a few clues. <b>You write one SQL query, and whoever does not fit goes home.</b></GameMap>;

function Table({ cols, data }) {
  return <div className="lineup-table"><table><thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead><tbody>{data.map((r, i) => <tr key={i}>{r.map((v, k) => <td key={k}>{v === null ? <em>NULL</em> : String(v)}</td>)}</tr>)}</tbody></table></div>;
}

export default function Lineup({ level }) {
  const p = useProgress();
  const index = LEVELS.indexOf(level);
  const next = LEVELS[index + 1];
  const [seed, setSeed] = useState(() => ({ code: readDraft(level.id) ?? level.starter, n: 0 }));
  const code = useRef(seed.code);
  const typing = useRef(null);
  const screen = useRef(null);
  const alive = useRef(true);
  const helped = useRef(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [city, setCity] = useState(0);
  const [seen, setSeen] = useState(0); // how many people the database has looked at
  const [told, setTold] = useState(false);
  const [tab, setTab] = useState('case');
  const [fails, setFails] = useState(0);
  const [loud, setLoud] = useState(soundOn);

  useEffect(() => {
    alive.current = true;
    document.body.classList.add('in-workspace');
    import('../../course/sql/engine.js').then((m) => m.loadSqlite()).catch(() => {});
    return () => { alive.current = false; document.body.classList.remove('in-workspace'); };
  }, []);

  const name = CITIES[city];
  const people = useMemo(() => peopleIn(name), [name]);
  const files = useMemo(() => filesOf(level, name), [level, name]);
  const words = useMemo(() => LEVELS.slice(0, index + 1).flatMap((l) => l.words), [index]);
  const here = result?.cities?.[city];
  const lastCity = (result?.cities?.length || 1) - 1;
  const running = Boolean(here) && !told;

  // The film: one look per person, then the verdict or the next city.
  useEffect(() => {
    if (!running) return undefined;
    if (calm()) { setCity(lastCity); setSeen(people.length); setTold(true); return undefined; }
    const over = seen >= people.length;
    const t = setTimeout(() => {
      if (!over) { sound(here.lit.includes(people[seen].name) ? 'grab' : 'move'); setSeen(seen + 1); }
      else if (city < lastCity) { setCity(city + 1); setSeen(0); }
      else setTold(true);
    }, over ? 1100 : BEAT);
    return () => clearTimeout(t);
  }, [running, seen, city]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (told) sound(result?.solved ? 'home' : 'bad'); }, [told]); // eslint-disable-line react-hooks/exhaustive-deps

  const count = result?.solved ? 2 + Number(!helped.current) : 0;
  const run = async () => {
    if (busy) return;
    setBusy(true); setTold(false); setResult(null); setCity(0); setSeen(0); setTab('case');
    progress.count(level.id, 'runs');
    const r = await play(level, code.current);
    if (!alive.current) return;
    setBusy(false);
    setResult(r);
    if (r.solved) { progress.completeLab(level.id); progress.stars(level.id, 2 + Number(!helped.current)); } else setFails((n) => n + 1);
    if (small()) screen.current?.scrollIntoView({ block: 'start' });
  };
  const put = (text) => { code.current = text; saveDraft(level.id, text); setSeed((s) => ({ code: text, n: s.n + 1 })); };
  const reset = () => { if (code.current === level.starter || window.confirm('Throw away your query and start this case again?')) { put(level.starter); setResult(null); setTold(false); setCity(0); setSeen(0); } };
  const change = (i) => { setCity(i); setSeen(people.length); };

  const state = (person, i) => (!here ? '' : i >= seen ? (i === seen && running ? 'now' : '') : here.lit.includes(person.name) ? 'lit' : 'out');
  const inLight = here && seen >= people.length ? here.lit.length : null;

  return (
    <article className="night lineup" data-testid="lineup">
      <header className="ws-top">
        <a href={GAME.href} className="up"><span aria-hidden="true">{GAME.icon}</span> Cases</a>
        <h2><span>{index + 1}.</span> {level.title}</h2>
        <Stars n={result && !told ? 0 : Math.max(told ? count : 0, starsOf(p, level.id))} />
        <button className="btn ghost small night-sound" aria-pressed={loud} onClick={() => { setSound(!loud); setLoud(!loud); }}>Sound {loud ? 'on' : 'off'}</button>
      </header>

      <section className="night-left" aria-label="The case">
        <div className="lineup-wall" ref={screen}>
          <div className="night-tabs" role="group" aria-label="Cities">
            {CITIES.map((c, i) => { const r = (told || i < city) && result?.cities?.[i]; return <button key={c} aria-pressed={i === city} disabled={busy || running} onClick={() => (told ? change(i) : setCity(i))}>{c}{r ? (r.ok ? ' ✓' : ' ✗') : ''}</button>; })}
            <span className="count" aria-live="polite">{inLight === null ? `${people.length} suspects` : `${inLight} in the light`}</span>
          </div>
          <ul className="lineup-people" aria-label={`The suspects in ${name}`}>
            {people.map((person, i) => (
              <li key={`${name}${person.id}`} className={state(person, i)} aria-label={`${person.name}: ${person.hat ? `${person.hat} hat` : 'no hat'}, ${person.coat} coat, ${person.glasses === 'yes' ? 'glasses' : 'no glasses'}, ${person.height} cm${here && i < seen ? (here.lit.includes(person.name) ? ', fits the query' : ', does not fit') : ''}`}>
                <div className="stand"><div className="body" style={{ height: `${person.height - SHORT}%` }}><Person p={person} /></div></div>
                <b>{person.name}</b><small>{person.height}</small>
              </li>
            ))}
          </ul>
        </div>
        <div className="lineup-tabs" role="tablist" aria-label="Papers">
          <button role="tab" aria-selected={tab === 'case'} onClick={() => setTab('case')}>The case</button>
          {Object.keys(files).map((f) => <button key={f} role="tab" aria-selected={tab === f} onClick={() => setTab(f)}><code>{f}</code></button>)}
          {here && <button role="tab" aria-selected={tab === 'result'} onClick={() => setTab('result')}>Result</button>}
        </div>
        <div className="night-talk" role="tabpanel">
          {tab === 'case' && (
            <>
              <div aria-live="polite" data-testid="verdict" data-stars={told && result?.solved ? count : undefined}>
                {busy && <p>Asking the database…</p>}
                {told && result?.solved && (
                  <div className="exp is-ok night-won">
                    <strong>{result.cities.map((c) => c.thief).join(' and ')}. Case closed!</strong> <Stars n={count} />
                    <p>One query, two cities. {helped.current ? 'Open the case again and solve it without a hint for the last star.' : 'It asks for the clues, not for a name.'}</p>
                    <div className="actions">{next ? <a className="btn" href={`${GAME.href}/${next.id}`}>Next: {next.title}</a> : <a className="btn" href={GAME.href}>That was the last case 🎉</a>}</div>
                  </div>
                )}
                {told && here && !result.solved && <div className="exp is-bad"><strong>Not yet.</strong> <Md text={result.cities[lastCity].say} /></div>}
                {result?.error && <div className="exp is-bad"><strong>The database did not understand that.</strong><Md text={explainError(result.error) || result.error} /></div>}
              </div>
              {!(told && result?.solved) && <><Md text={level.brief} /><Help level={level} fails={fails} learn={`#/sql/${level.learn}`} helped={() => { helped.current = true; }} /></>}
            </>
          )}
          {files[tab] && <Table {...files[tab]} />}
          {tab === 'result' && here && (here.table.columns.length ? <Table cols={here.table.columns} data={here.table.values} /> : <p className="note">No rows.</p>)}
        </div>
      </section>

      <section className="ws-code night-code" aria-label="Query">
        <div className="ws-file"><span>query.sql</span><small>the same query for both cities</small><button className="linklike" onClick={reset}>Start again</button></div>
        <Suspense fallback={<div className="editor loading">Opening the editor…</div>}>
          <Editor lang="sql" value={seed.code} version={`${level.id}-${seed.n}`} label="SQL query. Press Escape, then Tab, to leave the editor." onRun={run} api={typing}
            onChange={(v) => { code.current = v; saveDraft(level.id, v); }} />
        </Suspense>
        <div className="night-words" role="group" aria-label="Words for your query. Tap to type them.">
          {words.map((w) => <button key={w} className={level.words.includes(w) ? 'new' : undefined} onClick={() => typing.current?.insert(/^[()%]$|[.(]$/.test(w) ? w : ` ${w} `)}>{w}</button>)}
          {[...new Set(Object.values(files).flatMap((t) => t.cols))].filter((c) => c !== 'id').map((c) => <button key={c} className="col" onClick={() => typing.current?.insert(c)}>{c}</button>)}
        </div>
        <div className="ws-run">
          <button id="lineup-run" className="btn go" onClick={run} disabled={busy || running}>▶ {busy || running ? 'Looking…' : 'Ask the database'}</button>
          <span className="note">⌘ / Ctrl + Enter</span>
        </div>
      </section>
    </article>
  );
}
