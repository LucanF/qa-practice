// The course tests itself: every sample solution must pass, and every starter must not.
import { useRef, useState } from 'react';
import { missionsOf, trackById } from '../tracks.js';

const tidy = (s) => s.split('\n').map((l) => l.trimEnd()).join('\n').trim();

/** The "Play" screens of a lesson: every setting, order and picture must say what real Java says. */
async function verifyPlay(m) {
  const [{ run }, { programsOf }, { full }] = await Promise.all([import('../code/run.js'), import('../code/play/kinds.js'), import('../code/kit.js')]);
  const bad = [];
  for (const x of programsOf(m.play)) {
    const code = full(x.code);
    const r = await run(code, { input: x.input || [] });
    const ok = x.refused ? r.error : x.breaks ? r.line === x.breaks && r.error : !r.error && Boolean(r.crash) === Boolean(x.crash) && (x.out === undefined || tidy(r.out) === tidy(x.out));
    if (!ok) bad.push(`a Play screen is wrong: ${code} gives ${r.error || r.crash || r.out}`);
  }
  return [{ pass: !bad.length, error: bad.join('; ') }, { pass: false }];
}

/** Programming from zero: every guess and quick question must show the real output, every solution passes, every start fails. */
async function verifyCode(m) {
  const { judge, run } = await import('../code/run.js');
  const { CONCEPTS } = await import('../healer/concepts.js');
  const bad = [];
  const looks = m.kind === 'guided' ? [m.look, ...CONCEPTS[m.concept].asks] : [];
  for (const l of looks) {
    const r = await run(l.code, { input: l.input || [] });
    if (l.breaks ? r.line !== l.breaks : r.error || Boolean(r.crash) !== Boolean(l.crash) || tidy(r.out) !== tidy(l.options[l.a])) bad.push(`"${l.options[l.a]}" is not the output: ${r.error || r.crash || r.out}`);
  }
  let before = m.starter;
  for (const t of m.steps || [m.change, m.write]) {
    const good = await judge(t, t.solution);
    if (!good.pass) bad.push(`a solution fails: ${good.error || good.crash || JSON.stringify(good.checks.filter((c) => !c.ok))}`);
    if ((await judge(t, t.prepare || t.code || t.starter || before)).pass) bad.push('a start already passes');
    before = t.solution;
  }
  return [{ pass: !bad.length, error: bad.join('; ') }, { pass: false }];
}

async function verify(track, m, frame, play) {
  if (play) return verifyPlay(m);
  if (track.id === 'code') return verifyCode(m);
  if (track.id === 'java') { const { judge } = await import('../java/harness.js'); return [await judge(m, m.solution), await judge(m, m.starter)]; }
  if (track.id === 'playwright') { const { judgePlaywright } = await import('../pw/mini.js'); return [await judgePlaywright(m, m.solution, frame), await judgePlaywright(m, m.starter, frame)]; }
  if (track.id === 'sql') { const [{ judgeSql }, { DATA }] = await Promise.all([import('../sql/engine.js'), import('../sql/index.js')]); return [await judgeSql(m, m.solution, DATA), await judgeSql(m, m.starter, DATA)]; }
  if (track.id === 'ctf') { const { solve } = await import('../ctf/walkthrough.js'); return [{ pass: (await solve(m.id)).includes(m.flag) }, { pass: false }]; }
  return null;
}

export default function Verify() {
  const frame = useRef(null);
  const [state, setState] = useState({ run: 0, bad: [], now: '' });
  const start = async (track, missions, play) => {
    let run = 0;
    const bad = [];
    for (const m of missions) {
      setState({ run, bad: [...bad], now: m.id });
      try {
        const [good, starter] = await verify(track, m, frame.current, play);
        if (!good.pass) bad.push(`${m.id}: the solution fails. ${good.error || JSON.stringify(good.checks?.filter((c) => !c.ok) || good.bugs)}`.slice(0, 600));
        if (starter.pass) bad.push(`${m.id}: the starter code already passes.`);
      } catch (e) { bad.push(`${m.id}: ${e.message}`); }
      run++;
    }
    setState({ run, bad, now: '', over: true });
  };
  // "Programming from zero" goes module by module: it has the most to run.
  const code = trackById('code');
  const jobs = [...code.chapters.map((c, i) => [`code ${i + 1}`, code, c.missions]), ...code.chapters.map((c, i) => [`play ${i + 1}`, code, c.missions.filter((m) => m.play), true]), ...['java', 'playwright', 'sql', 'ctf'].map((id) => [id, trackById(id), missionsOf(trackById(id))])];
  return (
    <>
      <h2>Course self-test</h2>
      <p className="lead">For people who change the course. Every sample solution must pass, and every starter must fail.</p>
      <div className="actions">{jobs.map(([name, track, list, play]) => <button key={name} className="btn ghost" disabled={Boolean(state.now)} onClick={() => start(track, list, play)}>Test {name}</button>)}</div>
      <p role="status" data-testid="verify">{state.now ? `Running ${state.now}… (${state.run})` : state.over ? `${state.run} checked, ${state.bad.length} problems` : 'Ready'}</p>
      <ul>{state.bad.map((b) => <li key={b}>{b}</li>)}</ul>
      <iframe ref={frame} title="Practice app" style={{ width: '100%', height: 420, border: '2px solid var(--rule)' }} />
    </>
  );
}
