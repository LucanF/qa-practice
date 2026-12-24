import { useRef, useState } from 'react';
import { react } from '../../lib/mascot.js';
import { FIELDS, checkMessage, checkReport } from '../work/check.js';
import Md from './Md.jsx';

/** State that survives a closed tab, so a half-written report is never lost. */
function useDraft(id, start) {
  const key = `qa-practice-draft:${id}`;
  const [v, setV] = useState(() => { try { return JSON.parse(localStorage.getItem(key)) ?? start; } catch { return start; } });
  return [v, (next) => { setV(next); try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* storage full */ } }];
}

function Feedback({ checks }) {
  const bad = checks.filter((c) => !c.ok);
  return (
    <div className="result" data-testid="result" data-pass={!bad.length}>
      <h4>{checks.length - bad.length} of {checks.length} points are good</h4>
      <ul className="checks">{[...bad, ...checks.filter((c) => c.ok)].map((c) => <li key={c.name} className={c.ok ? undefined : 'fail'}>{c.name}{c.msg && <>: <span>{c.msg}</span></>}</li>)}</ul>
    </div>
  );
}
const Model = ({ text }) => <details className="solution"><summary>One good answer</summary><pre className="http">{text}</pre></details>;

export function ReportMission({ mission, onWin, children }) {
  const [v, setV] = useDraft(mission.id, { files: [] });
  const [checks, setChecks] = useState(null);
  const out = useRef(null);
  const set = (k, x) => setV({ ...v, [k]: x });
  const send = (e) => {
    e.preventDefault();
    const c = checkReport(mission, v);
    setChecks(c);
    if (c.every((x) => x.ok)) onWin(out.current); else react('sad', out.current, 'The developer has a question…');
    setTimeout(() => out.current?.scrollIntoView({ block: 'nearest' }), 30);
  };
  const choice = (k, list) => (
    <fieldset className="choice"><legend>{k === 'severity' ? 'Severity (how bad?)' : 'Priority (how soon?)'}</legend>
      {list.map((x) => <label key={x}><input type="radio" name={k} checked={v[k] === x} onChange={() => set(k, x)} /> {x}</label>)}
    </fieldset>
  );
  return (
    <div className="mission report">
      <section className="brief"><h4>What you saw</h4><Md text={mission.scene} /><p className="note">Goal: the developer can reproduce it without asking you anything.</p></section>
      <form className="work ticket" onSubmit={send}>
        {FIELDS.map(([k, label, tip, rows]) => (
          <label key={k}><span>{label}</span>{rows > 1 ? <textarea rows={rows} placeholder={tip} value={v[k] || ''} onChange={(e) => set(k, e.target.value)} /> : <input type="text" placeholder={tip} value={v[k] || ''} onChange={(e) => set(k, e.target.value)} />}</label>
        ))}
        {choice('severity', ['minor', 'major', 'critical'])}
        {choice('priority', ['low', 'medium', 'high'])}
        <fieldset className="choice files"><legend>Evidence to attach</legend>
          {mission.evidence.map((f, i) => <label key={f}><input type="checkbox" checked={v.files.includes(i)} onChange={() => set('files', v.files.includes(i) ? v.files.filter((x) => x !== i) : [...v.files, i])} /> 📎 {f}</label>)}
        </fieldset>
        <div className="actions"><button className="btn">Send the report</button></div>
        <div ref={out} aria-live="polite">{checks && <Feedback checks={checks} />}{checks && <Model text={mission.model} />}{children}</div>
      </form>
    </div>
  );
}

export function MessageMission({ mission, onWin, children }) {
  const [text, setText] = useDraft(mission.id, '');
  const [checks, setChecks] = useState(null);
  const out = useRef(null);
  const n = text.trim().split(/\s+/).filter(Boolean).length;
  const send = (e) => {
    e?.preventDefault();
    const c = checkMessage(mission, text);
    setChecks(c);
    if (c.every((x) => x.ok)) onWin(out.current); else react('sad', out.current, 'Almost. One more edit.');
  };
  return (
    <div className="mission">
      <section className="brief"><h4>The situation</h4><Md text={mission.scene} /></section>
      <form className="work ticket" onSubmit={send}>
        <label><span>To: {mission.to}</span><textarea className="prose" rows={7} aria-label="Your message" placeholder="Write it as you would in the chat. In English." value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send(e); }} /></label>
        <div className="actions"><button className="btn">Check my message</button><span className={n > mission.max ? 'badtext' : 'note'}>{n} / {mission.max} words</span></div>
        <div ref={out} aria-live="polite">{checks && <Feedback checks={checks} />}{checks && <Model text={mission.model} />}{children}</div>
      </form>
    </div>
  );
}

export function DecisionMission({ mission, onWin, children }) {
  const [at, setAt] = useState(0);
  const [tried, setTried] = useState([]);
  const [over, setOver] = useState(false);
  const step = mission.steps[at];
  const best = tried.length > 0 && step.options[tried.at(-1)][1] === 2;
  const last = at === mission.steps.length - 1;
  const choose = (i, el) => { setTried([...tried, i]); react(step.options[i][1] === 2 ? 'happy' : 'think', el, ['Hmm…', 'Not bad.', 'Good call!'][step.options[i][1]]); };
  if (over) return <div className="flash">{children}</div>;
  return (
    <div className="flash">
      <p className="steps">{mission.steps.map((_, i) => <i key={i} className={i < at ? 'past' : i === at ? 'now' : undefined} />)}</p>
      <div className="flash-card" key={at}><Md text={step.say} /></div>
      <div className="opts">
        {step.options.map(([t, q], i) => <button key={t} className={`opt${tried.includes(i) ? (q === 2 ? ' ok' : ' miss') : ''}`} disabled={best || tried.includes(i)} onClick={(e) => choose(i, e.currentTarget)}><b aria-hidden="true">{String.fromCharCode(65 + i)}</b><span>{t}</span></button>)}
      </div>
      {tried.length > 0 && (
        <div className={`exp ${best ? 'is-ok' : 'is-bad'}`} aria-live="polite">
          <strong>What happens</strong><Md text={step.options[tried.at(-1)][2]} />
          {best ? <button className="btn" onClick={(e) => { if (last) { setOver(true); onWin(e.currentTarget); } else { setAt(at + 1); setTried([]); } }}>{last ? 'Finish' : 'Go on'}</button> : <p className="note">Rewind. What else could you do?</p>}
        </div>
      )}
    </div>
  );
}
