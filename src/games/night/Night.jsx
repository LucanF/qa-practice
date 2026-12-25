// "Silk's Night Shift": the player writes Java, the spider walks. Picture on the left, code on the right.
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { progress, useProgress } from '../../lib/progress.js';
import Md from '../../course/ui/Md.jsx';
import { explainError } from '../../course/ui/explain.js';
import { COMMANDS, GAME, LEVELS, starsOf } from './levels.js';
import { bugsIn, play, sizeOf, startOf } from './play.js';
import { setSound, sound, soundOn } from './sound.js';
import Stage from './Stage.jsx';

const Editor = lazy(() => import('../../course/ui/Editor.jsx'));
const DIRS = ['up', 'right', 'down', 'left'];
const SPEEDS = [['Slow', 1.8], ['Normal', 1], ['Fast', 0.35]];
const LASTS = { ask: 170, say: 900, start: 250, home: 700 };
const lasts = (f, speed) => (LASTS[f.kind] || 330) * speed;
const draftKey = (id) => `qa-practice-draft:${id}`;
const readDraft = (id) => { try { return localStorage.getItem(draftKey(id)); } catch { return null; } };
const saveDraft = (id, code) => { try { localStorage.setItem(draftKey(id), code); } catch { /* storage full */ } };

const Stars = ({ n }) => <span className="night-stars" role="img" aria-label={`${n} of 3 stars`}>{[1, 2, 3].map((i) => <i key={i} className={i <= n ? 'on' : undefined} aria-hidden="true">★</i>)}</span>;

export function NightMap() {
  const p = useProgress();
  const next = LEVELS.find((l) => !p.labs?.[l.id]) || LEVELS[0];
  return (
    <>
      <h2>{GAME.icon} {GAME.name}</h2>
      <p className="night-intro">Bugs come out at night, and Silk the spider hunts them. She has no buttons: <b>you write Java, she does what it says.</b></p>
      <p><a className="btn big-btn" href={`${GAME.href}/${next.id}`}>{p.labs?.[LEVELS[0].id] ? `Play: ${next.title}` : 'Play'}</a></p>
      <ol className="night-map">
        {LEVELS.map((l, i) => (
          <li key={l.id}><a href={`${GAME.href}/${l.id}`} className={l === next ? 'next' : undefined}>
            <b aria-hidden="true">{i + 1}</b><span><strong>{l.title}</strong><small>{l.idea}</small></span><Stars n={starsOf(p, l.id)} />
          </a></li>
        ))}
      </ol>
      <p className="note">Every level is open. Stars: get out, catch every bug, keep the program short.</p>
    </>
  );
}

export default function Night({ level }) {
  const p = useProgress();
  const index = LEVELS.indexOf(level);
  const next = LEVELS[index + 1];
  const [seed, setSeed] = useState(() => ({ code: readDraft(level.id) ?? level.starter, n: 0 }));
  const code = useRef(seed.code);
  const typing = useRef(null);
  const [size, setSize] = useState(() => sizeOf(seed.code));
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // what play() gives
  const [at, setAt] = useState({ night: 0, i: 0 });
  const [playing, setPlaying] = useState(false);
  const [told, setTold] = useState(false); // the film has reached its end once
  const [speed, setSpeed] = useState(1);
  const [loud, setLoud] = useState(soundOn);
  const [hints, setHints] = useState(0);
  const [fails, setFails] = useState(0);
  const [solution, setSolution] = useState(false);
  const before = useRef(0); // the stars of this level when Run was pressed
  const screen = useRef(null);
  const alive = useRef(true);
  const seen = useMemo(() => LEVELS.slice(0, index + 1).flatMap((l) => l.adds), [index]);

  useEffect(() => {
    alive.current = true;
    document.body.classList.add('in-workspace');
    import('../../course/java/engine.js').then((m) => m.warmUp()).catch(() => {});
    return () => { alive.current = false; document.body.classList.remove('in-workspace'); };
  }, []);

  const rows = level.nights[at.night];
  const film = result?.nights?.[at.night]?.frames;
  const frames = useMemo(() => (film ? film.slice(0, at.i + 1) : [startOf(rows)]), [film, at.i, rows]);
  const frame = frames.at(-1);
  const last = (film?.length || 1) - 1;
  const lastNight = (result?.nights?.length || 1) - 1;
  const ending = Boolean(film) && at.night === lastNight && at.i === last;

  useEffect(() => {
    if (!playing) return undefined;
    const t = setTimeout(() => {
      if (at.i < last) setAt({ ...at, i: at.i + 1 });
      else if (at.night < lastNight) setAt({ night: at.night + 1, i: 0 });
      else setPlaying(false);
    }, lasts(frame, speed));
    return () => clearTimeout(t);
  }, [playing, at, last, lastNight, frame, speed]);

  useEffect(() => {
    if (!playing || !film) return;
    if (['move', 'turn', 'grab', 'open', 'home'].includes(frame.kind)) sound(frame.kind);
    else if (!['start', 'ask', 'say', 'pause'].includes(frame.kind)) sound('bad');
  }, [frame, playing, film]);

  // The verdict waits until the film is over: no spoilers.
  useEffect(() => { if (ending) setTold(true); }, [ending]);

  const count = result?.stars ? 1 + Number(result.stars.bugs) + Number(result.stars.short) : 0;
  const won = told && Boolean(result?.stars?.home);
  const lost = told && result?.nights && !result.stars.home;

  const run = async () => {
    if (busy) return;
    setBusy(true); setPlaying(false); setTold(false); setResult(null); setAt({ night: 0, i: 0 });
    before.current = starsOf(p, level.id);
    progress.count(level.id, 'runs');
    const r = await play(level, code.current);
    if (!alive.current) return;
    setBusy(false);
    setResult(r);
    if (r.stars?.home) {
      progress.completeLab(level.id);
      progress.stars(level.id, 1 + Number(r.stars.bugs) + Number(r.stars.short));
    } else setFails((n) => n + 1);
    if (r.nights) setPlaying(true);
    // On a phone the code is below the picture.
    if (window.matchMedia('(max-width: 899px)').matches) screen.current?.scrollIntoView({ block: 'start' });
  };
  const seek = (i) => { setPlaying(false); setAt({ ...at, i: Math.max(0, Math.min(last, i)) }); };
  const replay = () => { if (ending) setAt({ night: 0, i: 0 }); setPlaying(!playing); };
  const skip = () => { setPlaying(false); setAt({ night: lastNight, i: result.nights[lastNight].frames.length - 1 }); };
  const put = (text) => { code.current = text; saveDraft(level.id, text); setSize(sizeOf(text)); setSeed((s) => ({ code: text, n: s.n + 1 })); };
  const reset = () => { if (code.current === level.starter || window.confirm('Throw away your code and start this level again?')) { put(level.starter); setResult(null); setTold(false); setAt({ night: 0, i: 0 }); } };

  const mark = useMemo(() => (film && frame.line ? { line: frame.line, bad: ending && lost } : null), [film, frame, ending, lost]);
  const problem = useMemo(() => (result?.error && result.line ? { line: result.line, text: result.error.split('\n')[0] } : null), [result]);
  const caught = frame.gone.length;
  const bugs = bugsIn(rows);

  let says = <p className="note">Press Run and watch.</p>;
  if (busy) says = <p>Compiling your Java…</p>;
  else if (frame.kind === 'ask') says = <p>Line {frame.line}: <code>{frame.question || 'the condition'}</code>? <b className={frame.answer === 'yes' ? 'yes' : 'no'}>{frame.answer}</b></p>;
  else if (frame.kind === 'say') says = <p>Silk says: “{frame.say}”</p>;
  else if (film && frame.line) says = <p>Line {frame.line}: <code>{(result.code || '').split('\n')[frame.line - 1]?.trim()}</code></p>;

  return (
    <article className="night" data-testid="night">
      <header className="ws-top">
        <a href={GAME.href} className="up"><span aria-hidden="true">{GAME.icon}</span> Levels</a>
        <h2><span>{index + 1}.</span> {level.title}</h2>
        <Stars n={result && !told ? before.current : starsOf(p, level.id)} />
        <button className="btn ghost small night-sound" aria-pressed={loud} onClick={() => { setSound(!loud); setLoud(!loud); }}>Sound {loud ? 'on' : 'off'}</button>
      </header>

      <section className="night-left" aria-label="The game">
        <div className="night-screen" ref={screen}>
          {level.nights.length > 1 && (
            <div className="night-tabs" role="group" aria-label="Nights">
              {level.nights.map((_, n) => {
                const end = (told || n < at.night) && result?.nights?.[n]?.end;
                return <button key={n} aria-pressed={n === at.night} disabled={playing || busy} onClick={() => setAt({ night: n, i: 0 })}>Night {n + 1}{end ? (end === 'home' ? ' ✓' : ' ✗') : ''}</button>;
              })}
            </div>
          )}
          <Stage rows={rows} frames={frames} ms={lasts(frame, speed)} label={`Silk is in row ${frame.y + 1}, column ${frame.x + 1}, and looks ${DIRS[frame.dir]}. ${bugs - caught} of ${bugs} bugs are left.`} />
          <div className="night-hud"><span>Bugs {caught}/{bugs}</span>{frame.vars.map((v) => <span key={v.name} className="var"><code>{v.name} = {v.value}</code></span>)}</div>
        </div>
        <div className="night-play">
          <button className="btn small" onClick={replay} disabled={!film}>{playing ? 'Pause' : 'Play'}</button>
          <button className="btn ghost small" onClick={() => seek(at.i - 1)} disabled={!film || at.i === 0} aria-label="One step back">◀</button>
          <button className="btn ghost small" onClick={() => seek(at.i + 1)} disabled={!film || at.i === last} aria-label="One step forward">▶</button>
          <input type="range" min="0" max={last} value={at.i} disabled={!film} onChange={(e) => seek(Number(e.target.value))} aria-label="Rewind" />
          <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label="Speed">{SPEEDS.map(([n, v]) => <option key={n} value={v}>{n}</option>)}</select>
          {playing && <button className="btn ghost small" onClick={skip}>To the end</button>}
        </div>
        <div className="night-line">{says}</div>
        <div className="night-talk">
          <div aria-live="polite" data-testid="verdict" data-stars={won ? count : undefined}>
            {won && (
              <div className="exp is-ok night-won">
                <strong>{count === 3 ? 'Perfect night!' : 'Silk is out!'}</strong> <Stars n={count} />
                {!result.stars.bugs && <p>Some bugs got away. Catch them all for another star.</p>}
                {!result.stars.short && <p>Your program has {result.size} parts. It also works with {level.par}: that is the star for short code.</p>}
                <div className="actions">{next ? <a className="btn" href={`${GAME.href}/${next.id}`}>Next: {next.title}</a> : <a className="btn" href={GAME.href}>That was the last level 🎉</a>}</div>
              </div>
            )}
            {lost && <div className="exp is-bad"><strong>{level.nights.length > 1 ? `Night ${lastNight + 1}:` : 'Not yet.'}</strong><Md text={result.nights[lastNight].say || 'The program stopped.'} /><p className="note">Drag the slider to rewind and see which line did it.</p></div>}
            {result?.error && <div className="exp is-bad"><strong>{result.line ? `Look at line ${result.line}.` : 'The program did not start.'}</strong><Md text={explainError(result.error) || result.error} /></div>}
          </div>
          {!won && <Md text={level.brief} />}
          {hints > 0 && !won && <ol className="hints">{level.hints.slice(0, hints).map((h) => <li key={h}><Md text={h} /></li>)}</ol>}
          {solution && !won && <pre className="snippet"><code>{level.solution}</code></pre>}
          {!won && (
            <div className="help">
              {hints < level.hints.length && <button className="btn ghost small" onClick={() => { setHints(hints + 1); progress.count(level.id, 'hints'); }}>{hints ? 'Another hint' : 'Give me a hint'}</button>}
              {hints >= level.hints.length && fails > 1 && <button className="btn ghost small" aria-expanded={solution} onClick={() => { if (!solution) progress.count(level.id, 'solutions'); setSolution(!solution); }}>{solution ? 'Hide the solution' : 'Show a solution'}</button>}
              {fails > 1 && <a href={`#/code/code-${level.learn}`}>Learn “{level.idea}” in 5 minutes</a>}
            </div>
          )}
        </div>
      </section>

      <section className="ws-code night-code" aria-label="Code">
        <div className="ws-file"><span>Main.java</span><small>{size} parts · star for {level.par} or fewer</small><button className="linklike" onClick={reset}>Start again</button></div>
        <Suspense fallback={<div className="editor loading">Opening the editor…</div>}>
          <Editor lang="java-short" value={seed.code} version={`${level.id}-${seed.n}`} label="Java code. Press Escape, then Tab, to leave the editor." tips mark={mark} error={problem} onRun={run} api={typing}
            onChange={(v) => { code.current = v; setSize(sizeOf(v)); saveDraft(level.id, v); }} />
        </Suspense>
        <div className="night-words" role="group" aria-label="What Silk understands. Tap to put it in your code.">
          {seen.map((c) => <button key={c} className={level.adds.includes(c) ? 'new' : undefined} title={COMMANDS[c]} aria-label={`${c}: ${COMMANDS[c]}`} onClick={() => typing.current?.insert(/^(wall|on|at|laser)/.test(c) ? c : `${c};`)}>{c}</button>)}
        </div>
        <div className="ws-run">
          <button id="night-run" className="btn go" onClick={run} disabled={busy}>▶ {busy ? 'Compiling…' : 'Run'}</button>
          <span className="note">⌘ / Ctrl + Enter</span>
        </div>
      </section>
    </article>
  );
}
