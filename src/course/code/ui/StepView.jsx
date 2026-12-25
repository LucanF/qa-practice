// "Step by step": one sentence for each line that runs, with the variables next to it.
import { useEffect, useState } from 'react';
import Md from '../../ui/Md.jsx';

export default function StepView({ steps, at, onMove, busy, stale, onReload }) {
  const [playing, setPlaying] = useState(false);
  const last = (steps?.length || 0) - 1;
  useEffect(() => {
    if (!playing) return undefined;
    if (at >= last) { setPlaying(false); return undefined; }
    const t = setTimeout(() => onMove(at + 1), 1100);
    return () => clearTimeout(t);
  }, [playing, at, last, onMove]);
  if (busy) return <p className="ws-empty" role="status">{busy}</p>;
  if (!steps) return <div className="ws-empty"><p>{steps === null ? 'This program cannot be shown step by step. Does it run without errors?' : 'Watch the program line by line, with all its variables.'}</p><button className="btn small" onClick={onReload}>{steps === null ? 'Try again' : 'Start'}</button></div>;
  const s = steps[at];
  const calls = Array.from({ length: s.depth }, (_, d) => steps.slice(0, at + 1).findLast((x) => x.depth === d + 1)).filter(Boolean);
  const printed = steps.slice(0, at + 1).map((x) => x.printed || '').join('');
  const move = (n) => { setPlaying(false); onMove(Math.max(0, Math.min(last, n))); };
  return (
    <div className="ws-steps" data-testid="steps">
      <div className="ws-steps-bar">
        <button className="btn ghost small" onClick={() => move(at - 1)} disabled={at === 0}>◀ Back</button>
        <button className="btn small" onClick={() => move(at + 1)} disabled={at === last}>Next ▶</button>
        <button className="btn ghost small" onClick={() => { if (at === last) onMove(0); setPlaying(!playing); }}>{playing ? 'Pause' : 'Play'}</button>
        <input type="range" min="0" max={last} value={at} onChange={(e) => move(Number(e.target.value))} aria-label="Step" />
        <span className="note">{at + 1} / {last + 1}</span>
      </div>
      {stale && <p className="note">The code has changed since. <button className="linklike" onClick={onReload}>Show the new one</button></p>}
      <div aria-live="polite" className={s.bad ? 'say bad' : 'say'}><span className="num" aria-hidden="true">{s.line}</span><div><span className="visually-hidden">Line {s.line}. </span><Md text={s.say} /></div></div>
      <div className="ws-frames">
        {calls.map((c, d) => (
          <table key={d} className={d === calls.length - 1 ? 'now' : undefined}>
            <caption>{c.fn || 'main'}{d < calls.length - 1 && <small> waits</small>}</caption>
            <tbody>{c.vars.length ? c.vars.map((v) => <tr key={v.name} className={v.now && d === calls.length - 1 ? 'new' : undefined}><th scope="row">{v.name}</th><td>{v.value}</td></tr>) : <tr><td className="note">no variables yet</td></tr>}</tbody>
          </table>
        ))}
        <div className="ws-out"><b>Printed so far</b><pre>{printed || ' '}</pre></div>
      </div>
    </div>
  );
}
