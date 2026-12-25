// The coding workspace: the guide on the left, the editor and a terminal on the right, all on one screen.
// Guided missions go (Play →) Guess → See → Change → Write → Keep. Projects go step by step with the learner's own code.
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { progress, useProgress } from '../../../lib/progress.js';
import { react } from '../../../lib/mascot.js';
import { createShell } from '../../../terminal/shell.js';
import { doneIn, missionsOf, nextIn } from '../../tracks.js';
import Md from '../../ui/Md.jsx';
import { explainError } from '../../ui/explain.js';
import { toggleFocus, useFocus } from '../../ui/focus.js';
import { CONCEPTS } from '../../healer/concepts.js';
import { dayNumber, learned, slipped, stateOf, STATES } from '../../healer/healer.js';
import { slipOf } from '../../healer/slips.js';
import QuickFix from '../../healer/QuickFix.jsx';
import { metBefore } from '../learn.js';
import Ask from './Ask.jsx';
import Dictionary from './Dictionary.jsx';
import Lines, { piecesOf } from './Lines.jsx';
import Play, { playedAll } from '../play/Play.jsx';
import StepView from './StepView.jsx';
import Terminal from './Terminal.jsx';
import Tests, { firstDifference } from './Tests.jsx';
import Tutor, { useTutor } from './Tutor.jsx';

const Editor = lazy(() => import('../../ui/Editor.jsx'));
const engine = () => import('../run.js');
const GUIDED = [['guess', 'Guess'], ['see', 'See'], ['change', 'Change'], ['write', 'Write'], ['keep', 'Keep']];
const FILE = '/home/tester/Main.java';
const draftKey = (id) => `qa-practice-draft:${id}`;
const readDraft = (id) => { try { return localStorage.getItem(draftKey(id)); } catch { return null; } };
const saveDraft = (id, code) => { try { if (code === null) localStorage.removeItem(draftKey(id)); else localStorage.setItem(draftKey(id), code); } catch { /* storage full */ } };
const today = () => dayNumber();

/** What stands in the editor, what is asked, and where the draft is kept, for each step. */
function stepsOf(mission) {
  if (mission.kind === 'project') {
    return [...mission.steps.map((s, i) => ({ key: `p${i}`, label: String(i + 1), name: s.title, task: { ...s, hints: [s.hint] }, start: s.prepare || (i ? mission.steps[i - 1].solution : mission.starter), draft: `${mission.id}:p${i}` })), { key: 'keep', label: '★', name: 'Done' }];
  }
  return (mission.play ? [['play', 'Play'], ...GUIDED] : GUIDED).map(([key, name], i) => {
    const base = { key, label: String(i + 1), name };
    if (key === 'guess' || key === 'see') return { ...base, start: mission.look.code };
    if (key === 'change') return { ...base, start: mission.change.code, task: { ...mission.change, hints: [mission.change.hint] }, draft: `${mission.id}:change` };
    if (key === 'write') return { ...base, start: mission.write.starter, task: mission.write, draft: `${mission.id}:write` };
    return base;
  });
}

/** One plain sentence about what is wrong. */
function Problem({ result }) {
  if (result.error || result.crash) {
    const line = result.line || result.crashLine;
    const said = explainError(result.error || result.crash);
    return <div className="exp is-bad"><strong>{result.crash === 'Stopped.' ? 'You stopped the program.' : line ? `Look at line ${line}.` : result.mismatch ? 'Nearly.' : 'The program stopped.'}</strong><Md text={said || (result.mismatch ? result.error : 'Read the red message in the terminal. It names the reason.')} /></div>;
  }
  const c = result.checks.find((x) => !x.ok);
  const typed = result.input?.length ? ` The check typed ${result.input.map((x) => `“${x}”`).join(', ')}.` : '';
  let say = c.msg;
  if (c.output) {
    const [n, want, got] = firstDifference(c.want, c.got) || [1, c.want, c.got];
    say = want === undefined ? `Line ${n} is too much: \`${got}\`.` : got === undefined || got === '' ? `Line ${n} is missing. Expected: \`${want || '(an empty line)'}\`.` : `Line ${n} should be \`${want || '(empty)'}\`, but it is \`${got}\`.`;
    say += typed;
  } else if (!say) say = `\`${c.name}\` should give \`${c.want}\`, but it gives \`${c.got}\`.`;
  return <div className="exp is-bad"><strong>{c.rule ? 'It works. One more thing:' : 'It runs, but not yet right.'}</strong><Md text={say} /></div>;
}

function Uni({ uni }) {
  return (
    <section className="ws-uni">
      <h4><span aria-hidden="true">🎓</span> At university this is called</h4>
      <p className="uni-term"><b>{uni.term}</b> <span lang="ro">{uni.ro}</span></p>
      <Md text={uni.say} />
      <details><summary>A question from the exam</summary><Md text={uni.q} /><details><summary>Show the answer</summary><Md text={uni.a} /></details></details>
      <p className="note">{uni.course[0]} · <span lang="ro">{uni.course[1]}</span></p>
    </section>
  );
}

function Keep({ mission, track, chapter, skip }) {
  const p = useProgress();
  const next = skip ? nextIn(track, p) : nextIn(track, p, mission.id);
  const left = chapter.missions.length - doneIn(chapter.missions, p);
  return (
    <div data-testid="win">
      <p className="stamp">Pass ✓</p>
      <p><b>{left ? `${left} more in “${chapter.name}”.` : `“${chapter.name}” is complete. 🎉 A good moment for a break.`}</b></p>
      <div className="actions">
        {next ? <a className="btn" href={`${track.href}/${next.id}`}>Next: {next.title}</a> : <a className="btn" href={track.href}>All done: see the track</a>}
        <a href="#/home">Stop here, it is saved</a>
      </div>
      <h4>Why it matters at work</h4>
      <Md text={mission.work} />
      {mission.uni && <Uni uni={mission.uni} />}
      {mission.more && <><h4>Go further, if you like</h4><ul>{mission.more.map((m) => <li key={m}>{m}</li>)}</ul></>}
    </div>
  );
}

export default function Workspace({ track, chapter, mission, skip, account }) {
  const p = useProgress();
  const focus = useFocus();
  const isProject = mission.kind === 'project';
  const steps = useMemo(() => stepsOf(mission), [mission]);
  const met = useMemo(() => metBefore(mission.id), [mission]);
  const [at, setAt] = useState(() => {
    if (skip) return steps.findIndex((s) => s.key === 'write');
    const last = steps.findLastIndex((s) => s.draft && readDraft(s.draft));
    if (p.labs?.[mission.id]) return 0;
    return last >= 0 ? last : mission.play && playedAll(mission.id) ? 1 : 0;
  });
  const step = steps[at];
  const task = step.task;
  const [seed, setSeed] = useState(() => ({ code: (step.draft && readDraft(step.draft)) ?? step.start ?? '', n: 0 }));
  const code = useRef(seed.code);
  const [busy, setBusy] = useState('');
  const [result, setResult] = useState(null);
  const [passed, setPassed] = useState({});
  const [guessed, setGuessed] = useState(false);
  const [help, setHelp] = useState({ hints: 0, solution: false, lines: false, fails: 0 });
  const [offer, setOffer] = useState(null);
  const [panel, setPanel] = useState(null); // fix | tutor
  const [words, setWords] = useState(false);
  const [tab, setTab] = useState('terminal');
  const [pane, setPane] = useState('guide');
  const [log, setLog] = useState([{ kind: 'note', text: 'This is a real Java compiler, inside your browser. Press Run, or type a command.' }]);
  const [waiting, setWaiting] = useState(null);
  const [page, setPage] = useState('');
  const [trace, setTrace] = useState({ list: undefined, at: 0, code: '' });
  const [edits, setEdits] = useState(0);
  const slips = useRef({});
  const lastFail = useRef('');
  const compiled = useRef(null);
  const typed = useRef([]);
  const alive = useRef(true);
  const head = useRef(null);
  const shell = useRef(null);
  shell.current ||= createShell({ cwd: '/home/tester', files: { [FILE]: '' }, dirs: [], git: null, history: [] });
  const tutor = useTutor();

  useEffect(() => {
    alive.current = true;
    document.body.classList.add('in-workspace');
    import('../../java/engine.js').then((m) => m.warmUp()).catch(() => {});
    return () => { alive.current = false; document.body.classList.remove('in-workspace'); };
  }, []);

  const print = useCallback((...entries) => setLog((l) => [...l, ...entries.filter((e) => e.text)].slice(-120)), []);
  const put = (text) => { code.current = text; setSeed((s) => ({ code: text, n: s.n + 1 })); setEdits((n) => n + 1); };
  const go = (n) => {
    const s = steps[n];
    // In a project the learner's own code moves on to the next step.
    const own = isProject && s.draft && !s.task.prepare && n > 0 && passed[steps[n - 1].key] ? code.current : null;
    if (s.start !== undefined) { const text = own ?? (s.draft && readDraft(s.draft)) ?? s.start; if (own) saveDraft(s.draft, own); put(text); }
    setAt(n); setResult(null); setOffer(null); setPanel(null); setWaiting(null); setPane('guide'); setTrace({ list: undefined, at: 0, code: '' });
    setHelp({ hints: 0, solution: false, lines: false, fails: 0 });
    slips.current = {}; lastFail.current = ''; typed.current = [];
    setTab((t) => (t === 'steps' ? 'terminal' : t));
    setTimeout(() => head.current?.focus({ preventScroll: true }), 30);
  };

  /** Shows one run in the terminal. replace: the same program goes on after an answer. */
  const show = useCallback((r, { replace = false } = {}) => {
    const err = r.error || r.crash;
    setLog((l) => {
      const base = replace ? l.slice(0, l.findLastIndex((e) => e.kind === 'cmd') + 1) : l;
      const extra = [];
      if (r.out) extra.push({ kind: 'out', text: r.out.replace(/\n$/, '') });
      if (err) extra.push({ kind: 'err', text: err });
      if (!r.out && !err) extra.push({ kind: 'note', text: '(The program ran and printed nothing.)' });
      return [...base, ...extra].slice(-120);
    });
    setPage(r.out || '');
  }, []);

  /** Runs for a person: asks for input when the program does. */
  const play = async (source, input = []) => {
    setBusy('Running…');
    const r = await (await engine()).run(source, { input });
    if (!alive.current) return r;
    setBusy('');
    typed.current = input;
    show(r.need ? { ...r, crash: '', error: '' } : r, { replace: input.length > 0 });
    setWaiting(r.need ? { source, input } : null);
    return r;
  };

  const heal = (id, big) => {
    if (!id) return;
    slips.current[id] = (slips.current[id] || 0) + 1;
    progress.updateSkill(id, (s) => slipped(s, today(), { big }));
    if (big || slips.current[id] === 2) setOffer(id);
  };

  const start = async () => {
    if (busy || !step.start) return;
    setTab(result && !result.pass && tab === 'tests' ? 'tests' : tab === 'page' ? 'page' : 'terminal');
    setWaiting(null);
    if (window.matchMedia('(max-width: 899px)').matches) setPane('out');
    print({ kind: 'cmd', text: `${shell.current.prompt()} java Main.java` });
    if (!task) { await play(code.current, step.key === 'see' && code.current === step.start ? mission.look.input || [] : []); return; }
    const source = code.current;
    setBusy('Compiling…');
    react('think');
    let r;
    try { r = await (await engine()).judge(task, source); } catch (e) { r = { pass: false, out: '', error: `The engine did not start: ${e.message}. Check your connection and try again.`, checks: [] }; }
    if (!alive.current) return;
    setBusy('');
    typed.current = r.input || [];
    show(r);
    setResult(r);
    progress.count(mission.id, 'runs');
    if (r.pass) {
      react('happy', null);
      setOffer(null);
      setPassed((x) => ({ ...x, [step.key]: true }));
      if (at === steps.length - 2) finish();
      else setPane('guide');
      return;
    }
    react('sad', null);
    setPane((x) => (x === 'out' ? 'guide' : x));
    // The untouched start code is no mistake, and the same mistake counts once.
    if (source.trim() !== (step.start || '').trim() && source !== lastFail.current) {
      lastFail.current = source;
      setHelp((h) => ({ ...h, fails: h.fails + 1 }));
      heal(slipOf(r, source, mission, met));
    }
  };

  const finish = () => {
    if (skip) {
      progress.completeLabs(chapter.missions.filter((m) => m.kind === 'guided').map((m) => m.id));
      for (const m of chapter.missions) if (m.concept) progress.updateSkill(m.concept, (s) => learned(s, today()));
    } else {
      progress.completeLab(mission.id);
      if (mission.concept) progress.updateSkill(mission.concept, (s) => learned(s, today()));
    }
    react('cheer', null);
    setAt(steps.length - 1);
    setPanel(null);
    setPane('guide');
    setTimeout(() => head.current?.focus({ preventScroll: true }), 30);
  };

  const guess = (right) => {
    setGuessed(true);
    if (!right) heal(mission.concept);
  };

  const watch = async () => {
    const source = code.current;
    setTab('steps');
    setPane((x) => (x === 'guide' ? 'out' : x));
    if (trace.list && trace.code === source) return;
    setBusy('Preparing the steps…');
    const input = typed.current.length ? typed.current : (!task && mission.look?.input) || task?.cases?.[0]?.input || task?.input || [];
    const list = await (await engine()).trace(source, input);
    if (!alive.current) return;
    setBusy('');
    setTrace({ list, at: 0, code: source });
  };

  const command = async (line) => {
    if (waiting) { await play(waiting.source, [...waiting.input, line]); return; }
    const sh = shell.current;
    const text = line.trim();
    const cmd = { kind: 'cmd', text: `${sh.prompt()} ${text}` };
    const [name, arg] = text.split(/\s+/);
    if (name === 'java' || name === 'javac') {
      sh.state.history.push(text);
      print(cmd);
      const known = sh.isFile(sh.abs(arg || ''));
      if (!arg) print({ kind: 'err', text: `usage: ${name} ${name === 'javac' ? 'Main.java' : 'Main.java   (or: javac Main.java, then java Main)'}` });
      else if (name === 'java' && arg === 'Main') {
        if (!compiled.current) print({ kind: 'err', text: 'Error: Could not find or load main class Main\nCompile it first: javac Main.java' });
        else { if (compiled.current !== code.current) print({ kind: 'note', text: '(The code has changed since javac. This is the old version.)' }); await play(compiled.current); }
      } else if (!known && arg !== 'Main.java') print({ kind: 'err', text: `error: file not found: ${arg}` });
      else if (name === 'java') await play(arg === 'Main.java' ? code.current : sh.state.files[sh.abs(arg)]);
      else {
        setBusy('Compiling…');
        const r = await (await engine()).run(code.current, { compileOnly: true });
        if (!alive.current) return;
        setBusy('');
        if (r.error) print({ kind: 'err', text: r.error });
        else { compiled.current = code.current; sh.state.files[FILE.replace('.java', '.class')] = '(bytecode: for the Java machine, not for people)\n'; print({ kind: 'note', text: 'No message means that it worked. There is a new file, Main.class. Now try: java Main' }); }
      }
      return;
    }
    sh.state.files[FILE] = `${code.current}\n`;
    const r = sh.run(text);
    if (r.clear) { setLog([]); return; }
    const own = sh.state.files[FILE];
    if (own !== undefined && own !== `${code.current}\n`) put(own.replace(/\n$/, ''));
    print(cmd, { kind: r.error ? 'err' : 'out', text: name === 'help' ? `Java:\n  java Main.java     compile and run in one go\n  javac Main.java    compile only, makes Main.class\n  java Main          run what javac made\n\n${r.output}` : r.output });
  };

  const stop = async () => { (await import('../../java/engine.js')).stopJava(); };
  const hint = () => { setHelp((h) => ({ ...h, hints: h.hints + 1 })); progress.count(mission.id, 'hints'); };
  const solve = () => {
    if (!help.solution && !passed[step.key]) { progress.count(mission.id, 'solutions'); if (step.key !== 'change') heal(mission.concept, true); }
    setHelp((h) => ({ ...h, solution: !h.solution }));
  };
  const reset = () => { if (code.current === step.start || window.confirm('Throw away your code and start this step again?')) { put(step.start); if (step.draft) saveDraft(step.draft, null); setResult(null); } };

  const hints = task?.hints?.filter(Boolean) || [];
  const sortable = task && !isProject && step.key === 'write' && piecesOf(task.solution).pieces.length <= 16;
  const canLines = sortable && (help.hints >= 1 || help.fails >= 2);
  const canSolve = task && (help.hints >= hints.length || help.fails >= 3 || p.labs?.[mission.id]);
  const done = passed[step.key];
  const mark = tab === 'steps' && trace.list && trace.code === code.current ? trace.list[trace.at] : null;
  const line = result?.line || result?.crashLine;
  const problem = useMemo(() => (line ? { line, text: (result.error || result.crash).split('\n')[0] } : null), [result, line]);
  const state = mission.concept ? stateOf(p.skills?.[mission.concept]) : null;
  const all = missionsOf(track);

  const to = (key) => go(steps.findIndex((s) => s.key === key));
  const playing = step.key === 'play';

  let guide;
  if (panel === 'fix') guide = <QuickFix concept={offer} onDone={() => { setPanel(null); setOffer(null); slips.current = {}; }} />;
  else if (panel === 'tutor') guide = <Tutor mission={mission} step={step.key} getCode={() => code.current} result={result} account={account} onClose={() => setPanel(null)} />;
  else if (playing) guide = <Play key={mission.id} id={mission.id} screens={mission.play} onDone={() => to('guess')} />;
  else if (step.key === 'guess') {
    guide = (
      <>
        <p className="lead-in">Read the program. Do not run it yet.</p>
        <pre className="snippet only-small"><code>{mission.look.code}</code></pre>
        <Ask key={mission.id} ask={mission.look} showCode={false} onAnswer={guess}>
          {() => <button className="btn" onClick={() => { to('see'); setTimeout(() => document.getElementById('ws-run')?.click(), 60); }}>Run it and see</button>}
        </Ask>
        {!guessed && <p className="note">A wrong guess is fine. It makes the answer stick better.</p>}
      </>
    );
  } else if (step.key === 'see') {
    guide = (
      <>
        <Md text={mission.idea} />
        <div className="actions"><button className="btn" onClick={() => to('change')}>Got it, let me change it</button><button className="btn ghost" onClick={watch}>Watch it step by step</button></div>
        <p className="note">You can change this program and run it again. Nothing can break.</p>
      </>
    );
  } else if (step.key === 'keep') guide = <Keep mission={mission} track={track} chapter={chapter} skip={skip} />;
  else {
    guide = (
      <>
        {isProject && at === 0 && !result && <p className="lead-in">{mission.goal}</p>}
        {skip && !result && <p className="lead-in">Solve this without help, and the whole module “{chapter.name}” counts as done.</p>}
        <Md text={task.task} />
        <div aria-live="polite" data-testid="result" data-pass={result ? String(Boolean(result.pass)) : undefined}>
          {result && !result.pass && <Problem result={result} />}
          {done && <div className="exp is-ok"><strong>Exactly.</strong><div className="actions"><button className="btn" onClick={() => go(at + 1)}>{isProject ? `Next: ${steps[at + 1].name}` : 'Now write your own'}</button></div></div>}
        </div>
        {offer && !done && (
          <div className="ws-offer" data-testid="offer">
            <p><span aria-hidden="true">🩹</span> <b>{CONCEPTS[offer].name}</b> gets in your way. That is normal, and quick to repair.</p>
            <div className="actions"><button className="btn small" onClick={() => setPanel('fix')}>Quick fix · 1 minute</button><button className="btn ghost small" onClick={() => setOffer(null)}>Not now</button></div>
          </div>
        )}
        {help.hints > 0 && <ol className="hints">{hints.slice(0, help.hints).map((h, i) => <li key={i}><Md text={h} /></li>)}</ol>}
        {help.lines && <Lines task={task} onUse={(text) => { put(text); saveDraft(step.draft, text); setTimeout(() => document.getElementById('ws-run')?.click(), 60); }} />}
        {help.solution && <div className="solution"><p className="note">Read it, close it, and write it yourself. That is how it stays.</p><pre className="snippet"><code>{task.solution}</code></pre></div>}
        {!done && (
          <div className="help">
            {help.hints < hints.length && <button className="btn ghost small" onClick={hint}>{help.hints ? 'Another hint' : 'Give me a hint'}</button>}
            {canLines && <button className="btn ghost small" aria-expanded={help.lines} onClick={() => setHelp((h) => ({ ...h, lines: !h.lines }))}>{help.lines ? 'Put the lines away' : 'Give me the lines, mixed up'}</button>}
            {canSolve && <button className="btn ghost small" aria-expanded={help.solution} onClick={solve}>{help.solution ? 'Hide the solution' : 'Show a solution'}</button>}
          </div>
        )}
      </>
    );
  }

  return (
    <article className="ws" data-pane={pane} data-step={step.key} data-testid="workspace">
      <header className="ws-top">
        <a href={track.href} className="up"><span aria-hidden="true">{track.icon}</span> {chapter.name}</a>
        <h2>{mission.title}</h2>
        <span className="chapter-dots" aria-label={`${doneIn(chapter.missions, p)} of ${chapter.missions.length} done in ${chapter.name}`}>
          {chapter.missions.map((m) => <a key={m.id} href={`${track.href}/${m.id}`} title={m.title} aria-label={m.title} aria-current={m.id === mission.id ? 'step' : undefined} className={p.labs?.[m.id] ? 'done' : undefined} />)}
        </span>
        <span className="note ws-count">{all.indexOf(mission) + 1} of {all.length} · {mission.min} min{state && state !== 'new' ? ` · ${STATES[state]}` : ''}</span>
        <button className="btn ghost small" onClick={() => setWords(true)}>Words</button>
        <button className="btn ghost small ws-focus" aria-pressed={focus} onClick={toggleFocus}>{focus ? 'Leave focus' : 'Focus'}</button>
      </header>
      <div className="ws-panes" role="tablist" aria-label="View">
        {[['guide', 'Guide'], ['code', 'Code'], ['out', 'Output']].map(([k, n]) => <button key={k} role="tab" aria-selected={pane === k} onClick={() => setPane(k)}>{n}</button>)}
      </div>
      <section className="ws-guide" aria-label="Guide">
        <nav className="ws-nav" aria-label="Steps of this mission">
          {steps.map((s, i) => <button key={s.key} aria-current={i === at ? 'step' : undefined} disabled={skip || (s.key === 'keep' && !p.labs?.[mission.id]) || (isProject && i > 0 && s.key !== 'keep' && !passed[steps[i - 1].key] && !readDraft(s.draft) && !p.labs?.[mission.id])} className={i < at || passed[s.key] ? 'done' : undefined} onClick={() => go(i)} title={s.name}><b aria-hidden="true">{passed[s.key] ? '✓' : s.label}</b> <span>{isProject ? <span className="visually-hidden">{s.name}</span> : s.name}</span></button>)}
        </nav>
        <div className="ws-text">
          <h3 ref={head} tabIndex={-1} className={playing ? 'visually-hidden' : undefined}>{panel === 'fix' ? 'Quick fix' : panel === 'tutor' ? 'Your tutor' : isProject ? step.name : { play: 'Play', guess: 'What will happen?', see: 'What happened, and why', change: 'Change it', write: 'Write your own', keep: 'Yours now' }[step.key]}</h3>
          {guide}
        </div>
        {tutor.on && panel !== 'tutor' && step.key !== 'keep' && !playing && <button className="ws-tutor-btn" onClick={() => setPanel('tutor')}><span aria-hidden="true">💬</span> Stuck? Ask the tutor</button>}
      </section>
      {!playing && <section className="ws-code" aria-label="Code">
        <div className="ws-file"><span>Main.java</span>{step.key === 'guess' && <small>read only for now</small>}{step.start !== undefined && step.key !== 'guess' && <button className="linklike" onClick={reset}>Start again</button>}</div>
        <Suspense fallback={<div className="editor loading">Opening the editor…</div>}>
          <Editor lang="java-short" value={seed.code} version={`${mission.id}-${seed.n}`} label="Java code. Press Escape, then Tab, to leave the editor." tips readOnly={step.key === 'guess'} mark={mark} error={problem} onRun={start}
            onChange={(v) => { code.current = v; setEdits((n) => n + 1); if (step.draft) saveDraft(step.draft, v); }} />
        </Suspense>
        <div className="ws-run">
          {busy ? <button className="btn danger small" onClick={stop}>Stop</button> : <button id="ws-run" className="btn go" onClick={start} disabled={step.key === 'guess' || !step.start}>▶ Run{task ? ' and check' : ''}</button>}
          <span className="note" role="status">{busy || (step.key === 'guess' ? 'First your guess' : '⌘ / Ctrl + Enter')}</span>
        </div>
      </section>}
      {!playing && <section className="ws-output" aria-label="Output" data-edits={edits > 0}>
        <div className="ws-tabs" role="tablist" aria-label="Output">
          <button role="tab" aria-selected={tab === 'terminal'} onClick={() => setTab('terminal')}>Terminal</button>
          <button role="tab" aria-selected={tab === 'steps'} onClick={watch} disabled={step.key === 'guess' || Boolean(busy)}>Step by step</button>
          {task && <button role="tab" aria-selected={tab === 'tests'} onClick={() => setTab('tests')}>Checks{result?.checks?.length ? ` ${result.checks.filter((c) => c.ok).length}/${result.checks.length}` : ''}</button>}
          {mission.page && <button role="tab" aria-selected={tab === 'page'} onClick={() => setTab('page')}>Page</button>}
        </div>
        <div className="ws-panel" role="tabpanel">
          {tab === 'terminal' && <Terminal log={log} prompt={shell.current.prompt()} waiting={Boolean(waiting)} busy={busy} onLine={command} history={shell.current.state.history} />}
          {tab === 'steps' && <StepView steps={trace.list} at={trace.at} onMove={(n) => setTrace((t) => ({ ...t, at: n }))} busy={busy} stale={Boolean(trace.list) && trace.code !== code.current} onReload={() => { setTrace({ list: undefined, at: 0, code: '' }); setTimeout(watch, 0); }} />}
          {tab === 'tests' && <Tests result={result} />}
          {tab === 'page' && <iframe className="ws-page" title="Your web page" sandbox="" srcDoc={page || '<p style="font-family:sans-serif">Run the program. What it prints becomes the page.</p>'} />}
        </div>
      </section>}
      {words && <Dictionary onClose={() => setWords(false)} />}
    </article>
  );
}
