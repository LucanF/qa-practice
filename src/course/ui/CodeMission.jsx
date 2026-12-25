// The player for java, playwright and sql missions: (play →) idea → job → check → win.
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { react } from '../../lib/mascot.js';
import Md from './Md.jsx';
import Play, { playedAll } from '../code/play/Play.jsx';
import { explainError } from './explain.js';

const Editor = lazy(() => import('./Editor.jsx'));
const draftKey = (id) => `qa-practice-draft:${id}`;
const readDraft = (id) => { try { return localStorage.getItem(draftKey(id)); } catch { return null; } };
const saveDraft = (id, code) => { try { if (code === null) localStorage.removeItem(draftKey(id)); else localStorage.setItem(draftKey(id), code); } catch { /* storage full */ } };

function Table({ table }) {
  if (!table?.columns.length) return null;
  return (
    <div className="table-wrap result-table">
      <table>
        <thead><tr>{table.columns.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
        <tbody>{table.values.slice(0, 30).map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}>{v === null ? <em>NULL</em> : String(v)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Result({ result, playground }) {
  const { pass, checks = [], bugs, error, expected, table } = result;
  const failed = checks.filter((c) => !c.ok);
  const said = explainError(error || failed[0]?.msg);
  return (
    <div className="result" data-testid="result" data-pass={pass}>
      {error && (
        <div className="exp is-bad">
          <strong>{result.line ? `Line ${result.line} needs a look` : 'It stopped with an error'}</strong>
          {said && <Md text={said} />}
          <details open={!said}><summary>The exact message</summary><pre className="http">{error}</pre></details>
        </div>
      )}
      {!error && failed.length > 0 && <div className="exp is-bad"><strong>Not green yet{/^(The|It) /.test(failed[0].name) ? '' : `: ${failed[0].name}`}</strong><pre className="msg">{failed[0].msg}</pre>{said && <Md text={said} />}</div>}
      {!error && !failed.length && bugs?.some((b) => !b.caught) && <div className="exp is-bad"><strong>Green on the correct code. Good start!</strong><Md text="But a bug is still free. What would go wrong for a user? Check exactly that." /></div>}
      {bugs?.length > 0 && result.healthy && (
        <div className="hunt">
          <h4>Bugs caught: {bugs.filter((b) => b.caught).length} of {bugs.length}</h4>
          <ul>{bugs.map((b) => <li key={b.name} className={b.caught ? 'caught' : undefined}><span aria-hidden="true">{b.caught ? '🕸️' : '🐛'}</span> {b.name} <small>{b.caught ? 'caught' : 'still running free'}</small></li>)}</ul>
        </div>
      )}
      {result.console && <><h4>{playground ? 'Output' : 'Your output'}</h4><pre className="console">{result.console}</pre></>}
      {expected && !pass && !error && <><h4>Expected output</h4><pre className="console want">{expected}</pre></>}
      <Table table={table} />
      {checks.length > 1 && <details className="all-checks"><summary>All checks ({checks.length - failed.length} of {checks.length} green)</summary><ul className="checks">{checks.map((c, i) => <li key={i} className={c.ok ? undefined : 'fail'}>{c.name}</li>)}</ul></details>}
    </div>
  );
}

export default function CodeMission({ mission, track, done, onWin, children }) {
  const draft = readDraft(mission.id);
  const playground = mission.kind === 'free';
  const lang = track.lang || 'java';
  const [step, setStep] = useState(draft || done || !mission.idea ? 'job' : mission.play && !playedAll(mission.id) ? 'play' : 'idea');
  const [seed, setSeed] = useState({ code: draft ?? mission.starter, n: 0 });
  const code = useRef(seed.code);
  const [busy, setBusy] = useState('');
  const [result, setResult] = useState(null);
  const [tries, setTries] = useState(0);
  const [hints, setHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const frame = useRef(null);
  const out = useRef(null);
  const [schema, setSchema] = useState(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    if (lang === 'java') import('../java/engine.js').then((m) => m.warmUp()).catch(() => {});
    if (lang === 'sql') import('../sql/index.js').then((m) => setSchema(m.SCHEMA));
    return () => { alive.current = false; };
  }, [lang]);

  const put = (text) => { code.current = text; setSeed((s) => ({ code: text, n: s.n + 1 })); };
  const check = async () => {
    if (busy) return;
    setStep('job');
    setBusy(lang === 'java' ? 'Compiling…' : 'Running…');
    react('think');
    let r;
    try {
      if (lang === 'java') r = await (await import('../java/harness.js')).judge(mission, code.current);
      else if (lang === 'sql') { const [e, d] = await Promise.all([import('../sql/engine.js'), import('../sql/index.js')]); r = await e.judgeSql(mission, code.current, d.DATA); }
      else r = await (await import('../pw/mini.js')).judgePlaywright(mission, code.current, frame.current, (s) => alive.current && setBusy(s));
    } catch (e) {
      r = { pass: false, error: `The engine did not start: ${e.message}. Check your connection and try again.`, checks: [] };
    }
    if (!alive.current) return;
    setBusy('');
    setResult(r);
    if (playground) { react(r.pass ? 'happy' : 'sad', out.current, r.pass ? 'It runs!' : undefined); return; }
    if (r.pass) onWin(out.current); else { setTries((n) => n + 1); react('sad', out.current); }
    setTimeout(() => out.current?.scrollIntoView({ block: 'nearest', behavior: 'auto' }), 30);
  };

  const canSolve = tries >= 2 || hints >= (mission.hints?.length || 0) || done;
  if (step === 'play') return <section className="mission-play" aria-label="Play"><Play key={mission.id} id={mission.id} screens={mission.play} end="Now in real SQL" onDone={() => setStep('idea')} /></section>;
  return (
    <div className={`mission ${lang}`}>
      <section className="brief" aria-label="Instructions">
        {mission.idea && !playground && (
          <div className="tabs" role="tablist">
            {mission.play && <button role="tab" aria-selected="false" onClick={() => setStep('play')}>1. Play</button>}
            <button role="tab" aria-selected={step === 'idea'} onClick={() => setStep('idea')}>{mission.play ? 2 : 1}. The idea</button>
            <button role="tab" aria-selected={step === 'job'} onClick={() => setStep('job')}>{mission.play ? 3 : 2}. Your job</button>
          </div>
        )}
        {step === 'idea' ? (
          <>
            <Md text={mission.idea} />
            <button className="btn" onClick={() => setStep('job')}>Got it, show my job</button>
          </>
        ) : (
          <>
            <Md text={mission.task} />
            {mission.mutants?.length > 0 && !result?.bugs && <p className="note">🐛 {mission.mutants.length} planted bug{mission.mutants.length > 1 ? 's' : ''} to catch. Your tests must be green on the correct code.</p>}
            {mission.bugs?.length > 0 && !result?.bugs && <p className="note">🐛 {mission.bugs.length} planted bug{mission.bugs.length > 1 ? 's' : ''} to catch: {mission.bugs.map((b) => b[1]).join(', ')}.</p>}
            {schema && <details open><summary>Tables</summary><ul className="schema">{schema.map(([name, cols]) => <li key={name}><b>{name}</b> <span>{cols}</span></li>)}</ul></details>}
            {hints > 0 && <ol className="hints">{mission.hints.slice(0, hints).map((h, i) => <li key={i}><Md text={h} /></li>)}</ol>}
            {!playground && (
              <div className="help">
                {hints < (mission.hints?.length || 0) && <button className="btn ghost small" onClick={() => setHints(hints + 1)}>{hints ? 'Another hint' : 'Give me a hint'}</button>}
                {canSolve && <button className="btn ghost small" onClick={() => setShowSolution(!showSolution)}>{showSolution ? 'Hide the solution' : 'Show a solution'}</button>}
              </div>
            )}
            {showSolution && <div className="solution"><p className="note">Read it, close it, then write it yourself. That is how it sticks.</p><pre className="snippet"><code>{mission.solution}</code></pre></div>}
          </>
        )}
      </section>
      <section className="work" aria-label="Workspace">
        <Suspense fallback={<div className="editor loading">Opening the editor…</div>}>
          <Editor lang={lang} value={seed.code} version={`${mission.id}-${seed.n}`} label={`${track.name} code`} error={result?.line ? { line: result.line, text: result.error.split('\n')[0] } : null} onRun={check}
            onChange={(v) => { code.current = v; saveDraft(mission.id, v); }} />
        </Suspense>
        <div className="actions">
          <button className="btn go" onClick={check} disabled={Boolean(busy)}>{busy || (playground ? 'Run' : 'Check my code')}</button>
          <kbd>⌘ / Ctrl + Enter</kbd>
          <button className="linklike" onClick={() => { if (code.current === mission.starter || window.confirm('Throw away your code and start again?')) { put(mission.starter); saveDraft(mission.id, null); setResult(null); } }}>Start again</button>
        </div>
        {lang === 'ts' && <div className="app-frame"><div className="app-bar">Practice app {busy && <span role="status">· {busy}</span>}</div><iframe ref={frame} title="Nibbl practice app" src={`${import.meta.env.BASE_URL}nibbl/index.html`} /></div>}
        <div ref={out} aria-live="polite">{result && <Result result={result} playground={playground} />}{children}</div>
      </section>
    </div>
  );
}
