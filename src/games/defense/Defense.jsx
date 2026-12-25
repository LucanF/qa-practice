// "Bug Defense": releases walk to production, and every test is a gate. All of them look the same until a test looks inside.
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { progress, useProgress } from '../../lib/progress.js';
import Md from '../../course/ui/Md.jsx';
import { explainError } from '../../course/ui/explain.js';
import { GameMap, Help, Stars, calm, readDraft, saveDraft, small, starsOf } from '../kit.jsx';
import { setSound, sound, soundOn } from '../night/sound.js';
import { GAME, LEVELS } from './levels.js';
import { gatesIn, lanesOf, play } from './play.js';

const Editor = lazy(() => import('../../course/ui/Editor.jsx'));
const BEAT = 420;

export const DefenseMap = () => <GameMap game={GAME} levels={LEVELS} note="two for a safe road, one more for few tests.">New releases walk to your customers. Some are broken, and you cannot see which. <b>Every test you write is a gate that stops them.</b></GameMap>;

const box = (fill, x, y, width, height) => <rect fill={fill} x={x} y={y} width={width} height={height} />;
/** A release is a parcel with legs. When it is found out, the bug inside shows itself. */
function Walker({ mood }) {
  const bug = mood === 'stopped' || mood === 'escaped';
  return (
    <svg viewBox="0 0 20 20" shapeRendering="crispEdges" aria-hidden="true">
      <g className="legs">{box('#0d0e1c', 5, 16, 2, 4)}{box('#0d0e1c', 13, 16, 2, 4)}</g>
      {bug && <>{box('#0d0e1c', 5, 0, 1, 4)}{box('#0d0e1c', 14, 0, 1, 4)}{box('#0d0e1c', 0, 8, 2, 1)}{box('#0d0e1c', 18, 8, 2, 1)}{box('#0d0e1c', 0, 13, 2, 1)}{box('#0d0e1c', 18, 13, 2, 1)}</>}
      {box('#0d0e1c', 2, 3, 16, 14)}
      {box(bug ? '#ff7a3d' : mood === 'home' ? '#63d295' : '#d9a566', 3, 4, 14, 12)}
      {!bug && box(mood === 'home' ? '#3fae6c' : '#b9834a', 9, 4, 2, 5)}
      {box('#fff', 5, 9, 3, 3)}{box('#fff', 12, 9, 3, 3)}{box('#0d0e1c', 7, 10, 1, 2)}{box('#0d0e1c', 14, 10, 1, 2)}
      {bug && <>{box('#0d0e1c', 4, 8, 4, 1)}{box('#0d0e1c', 12, 8, 4, 1)}</>}
    </svg>
  );
}

export default function Defense({ level }) {
  const p = useProgress();
  const index = LEVELS.indexOf(level);
  const next = LEVELS[index + 1];
  const [seed, setSeed] = useState(() => ({ code: readDraft(level.id) ?? level.starter, n: 0 }));
  const code = useRef(seed.code);
  const screen = useRef(null);
  const alive = useRef(true);
  const [gates, setGates] = useState(() => gatesIn(seed.code));
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [beat, setBeat] = useState(0);
  const [told, setTold] = useState(false);
  const [fails, setFails] = useState(0);
  const [loud, setLoud] = useState(soundOn);

  useEffect(() => {
    alive.current = true;
    document.body.classList.add('in-workspace');
    import('../../course/java/engine.js').then((m) => m.warmUp()).catch(() => {});
    return () => { alive.current = false; document.body.classList.remove('in-workspace'); };
  }, []);

  const film = Boolean(result?.lanes);
  const running = film && !told;
  const lanes = film ? result.lanes : lanesOf(level).map((bug) => ({ bug, stop: null }));
  const shown = film ? result.gates : gates;
  const end = shown.length + 1; // the city
  const beats = end + lanes.length - 1;
  // Lane i starts one beat after lane i - 1, and stops at the first gate that notices something.
  const at = (l, i) => (film ? Math.max(0, Math.min(beat - i, l.stop === null ? end : l.stop + 1)) : 0);
  const moodOf = (l, i) => { if (!film) return ''; const x = at(l, i); if (l.stop !== null && x === l.stop + 1) return l.bug ? 'stopped' : 'alarm'; return x === end ? (l.bug ? 'escaped' : 'home') : beat > i ? 'walking' : ''; };

  useEffect(() => {
    if (!running) return undefined;
    if (calm()) { setBeat(beats); setTold(true); return undefined; }
    const t = setTimeout(() => {
      if (beat >= beats) { setTold(true); return; }
      setBeat(beat + 1);
    }, beat >= beats ? 500 : BEAT);
    if (beat) {
      const now = lanes.map((l, i) => (at(l, i) === beat - i ? moodOf(l, i) : ''));
      sound(now.includes('escaped') || now.includes('alarm') ? 'bad' : now.includes('stopped') ? 'grab' : 'move');
    }
    return () => clearTimeout(t);
  }, [running, beat]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (told && result?.solved) sound('home'); }, [told]); // eslint-disable-line react-hooks/exhaustive-deps

  const count = result?.solved ? 2 + Number(result.short) : 0;
  const run = async () => {
    if (busy) return;
    setBusy(true); setTold(false); setResult(null); setBeat(0);
    progress.count(level.id, 'runs');
    const r = await play(level, code.current);
    if (!alive.current) return;
    setBusy(false);
    setResult(r);
    if (r.solved) { progress.completeLab(level.id); progress.stars(level.id, 2 + Number(r.short)); } else setFails((n) => n + 1);
    if (small()) screen.current?.scrollIntoView({ block: 'start' });
  };
  const typed = (v) => { code.current = v; saveDraft(level.id, v); setGates(gatesIn(v)); if (told) { setResult(null); setTold(false); setBeat(0); } };
  const put = (text) => { typed(text); setSeed((s) => ({ code: text, n: s.n + 1 })); };
  const reset = () => { if (code.current === level.starter || window.confirm('Throw away your tests and start this level again?')) put(level.starter); };
  const lost = told && film && !result.solved;
  const good = film && result.lanes.find((l) => !l.bug);
  const idle = told && film ? result.useful.map((n, g) => (n ? null : result.gates[g])).filter(Boolean) : [];

  return (
    <article className="night defense" data-testid="defense">
      <header className="ws-top">
        <a href={GAME.href} className="up"><span aria-hidden="true">{GAME.icon}</span> Levels</a>
        <h2><span>{index + 1}.</span> {level.title}</h2>
        <Stars n={result && !told ? 0 : Math.max(told ? count : 0, starsOf(p, level.id))} />
        <button className="btn ghost small night-sound" aria-pressed={loud} onClick={() => { setSound(!loud); setLoud(!loud); }}>Sound {loud ? 'on' : 'off'}</button>
      </header>

      <section className="night-left" aria-label="The game">
        <div className="defense-road" ref={screen} style={{ '--stops': end + 1, '--beat': `${BEAT}ms` }}>
          <div className="gates" aria-hidden="true">{shown.map((g, i) => <i key={i} style={{ '--at': i + 1 }} title={g}><b>{i + 1}</b></i>)}<i className="city" style={{ '--at': end }}><b>🏙️</b></i></div>
          <ol className="lanes" aria-label="Releases on their way to the customers">
            {lanes.map((l, i) => {
              const mood = moodOf(l, i);
              return (
                <li key={l.bug} className={`${mood}${at(l, i) / end > 0.5 ? ' late' : ''}`} style={{ '--at': at(l, i) }}>
                  <span className="walker"><Walker mood={mood} /></span>
                  <span className="who">{['stopped', 'escaped'].includes(mood) ? level.bugs[l.bug - 1].name : ['home', 'alarm'].includes(mood) ? 'The good release' : `Release ${i + 1}`}<span className="visually-hidden">{{ stopped: `, stopped by gate ${l.stop + 1}`, escaped: ', went live', home: ', went live', alarm: `, stopped by gate ${l.stop + 1}` }[mood]}</span></span>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="night-line"><p>{busy ? 'Compiling your tests…' : running ? 'Here they come…' : shown.length ? shown.map((g, i) => `${i + 1} ${g}`).join('  ·  ') : 'No gate yet. Every @Test builds one.'}</p></div>
        <div className="night-talk">
          <div aria-live="polite" data-testid="verdict" data-stars={told && result?.solved ? count : undefined}>
            {told && result?.solved && (
              <div className="exp is-ok night-won">
                <strong>The city sleeps well!</strong> <Stars n={count} />
                {!result.short && <p>You have {result.gates.length} gates. It also works with {level.par}{idle.length ? `. This one stopped nothing: \`${idle[0]}\``.replaceAll('`', '') : ''}.</p>}
                <div className="actions">{next ? <a className="btn" href={`${GAME.href}/${next.id}`}>Next: {next.title}</a> : <a className="btn" href={GAME.href}>That was the last level 🎉</a>}</div>
              </div>
            )}
            {lost && result.falseAlarm && <div className="exp is-bad"><strong>False alarm!</strong> <Md text={`Gate ${good.stop + 1}, \`${result.gates[good.stop]}\`, stopped the **good** release${good.msg ? `: ${good.msg}` : ''}. Is the test right about the rule?`} /></div>}
            {lost && !result.falseAlarm && <div className="exp is-bad"><strong>{result.escaped.length === 1 ? 'One bug is live.' : `${result.escaped.length} bugs are live.`}</strong><ul className="calls">{result.escaped.slice(0, 3).map((b) => <li key={b}>📞 “{level.bugs[b - 1].hurts}”</li>)}</ul></div>}
            {result?.error && <div className="exp is-bad"><strong>{result.line ? `Look at line ${result.line}.` : 'The tests did not start.'}</strong><Md text={explainError(result.error) || result.error} /></div>}
          </div>
          {!(told && result?.solved) && (
            <>
              <Md text={level.brief} />
              <div className="defense-rule"><b>The rule</b><p>{level.rule}</p>{level.api.map((a) => <code key={a}>{a}</code>)}</div>
              <Help level={level} fails={fails} learn={level.learn} />
            </>
          )}
        </div>
      </section>

      <section className="ws-code night-code" aria-label="Code">
        <div className="ws-file"><span>{/class (\w+)/.exec(level.starter)[1]}.java</span><small>{gates.length} {gates.length === 1 ? 'gate' : 'gates'} · star for {level.par} or fewer</small><button className="linklike" onClick={reset}>Start again</button></div>
        <Suspense fallback={<div className="editor loading">Opening the editor…</div>}>
          <Editor lang="java" value={seed.code} version={`${level.id}-${seed.n}`} label="JUnit tests. Press Escape, then Tab, to leave the editor." onRun={run} onChange={typed}
            error={result?.error && result.line ? { line: result.line, text: result.error.split('\n')[0] } : null} />
        </Suspense>
        <div className="ws-run">
          <button id="defense-run" className="btn go" onClick={run} disabled={busy || running}>▶ {busy ? 'Compiling…' : running ? 'Watch…' : 'Open the road'}</button>
          <span className="note">⌘ / Ctrl + Enter</span>
        </div>
      </section>
    </article>
  );
}
