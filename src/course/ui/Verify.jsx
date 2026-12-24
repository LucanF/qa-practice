// The course tests itself: every sample solution must pass, and every starter must not.
import { useRef, useState } from 'react';
import { TRACKS, missionsOf } from '../tracks.js';

async function verify(track, m, frame) {
  if (track.id === 'java') { const { judge } = await import('../java/harness.js'); return [await judge(m, m.solution), await judge(m, m.starter)]; }
  if (track.id === 'playwright') { const { judgePlaywright } = await import('../pw/mini.js'); return [await judgePlaywright(m, m.solution, frame), await judgePlaywright(m, m.starter, frame)]; }
  if (track.id === 'sql') { const [{ judgeSql }, { DATA }] = await Promise.all([import('../sql/engine.js'), import('../sql/index.js')]); return [await judgeSql(m, m.solution, DATA), await judgeSql(m, m.starter, DATA)]; }
  if (track.id === 'ctf') { const { solve } = await import('../ctf/walkthrough.js'); return [{ pass: (await solve(m.id)).includes(m.flag) }, { pass: false }]; }
  return null;
}

export default function Verify() {
  const frame = useRef(null);
  const [state, setState] = useState({ run: 0, bad: [], now: '' });
  const start = async (ids) => {
    let run = 0;
    const bad = [];
    for (const track of TRACKS.filter((t) => ids.includes(t.id))) {
      for (const m of missionsOf(track)) {
        setState({ run, bad: [...bad], now: m.id });
        try {
          const [good, starter] = await verify(track, m, frame.current);
          if (!good.pass) bad.push(`${m.id}: the solution fails. ${good.error || JSON.stringify(good.checks?.filter((c) => !c.ok) || good.bugs)}`.slice(0, 600));
          if (starter.pass) bad.push(`${m.id}: the starter code already passes.`);
        } catch (e) { bad.push(`${m.id}: ${e.message}`); }
        run++;
      }
    }
    setState({ run, bad, now: '', over: true });
  };
  return (
    <>
      <h2>Course self-test</h2>
      <p className="lead">For people who change the course. Every sample solution must pass, and every starter must fail.</p>
      <div className="actions">{['java', 'playwright', 'sql', 'ctf'].map((id) => <button key={id} className="btn ghost" disabled={Boolean(state.now)} onClick={() => start([id])}>Test {id}</button>)}</div>
      <p role="status" data-testid="verify">{state.now ? `Running ${state.now}… (${state.run})` : state.over ? `${state.run} checked, ${state.bad.length} problems` : 'Ready'}</p>
      <ul>{state.bad.map((b) => <li key={b}>{b}</li>)}</ul>
      <iframe ref={frame} title="Practice app" style={{ width: '100%', height: 420, border: '2px solid var(--rule)' }} />
    </>
  );
}
