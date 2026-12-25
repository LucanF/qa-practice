// The AI tutor next to the code. It sees the task, the code and the last result, and answers with a hint.
import { useEffect, useRef, useState } from 'react';
import Md from '../../ui/Md.jsx';
import { idToken, syncAvailable } from '../../../lib/sync.js';

let known = null;
/** Is the tutor there? Asked once per visit. */
export function useTutor() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let alive = true;
    known ||= syncAvailable ? fetch('/api/tutor').then((r) => (r.ok ? r.json() : { on: false })).then((r) => r.on === true).catch(() => false) : Promise.resolve(false);
    known.then((v) => alive && setOn(v));
    return () => { alive = false; };
  }, []);
  return { on };
}

const CHIPS = ['Give me a nudge', 'Explain the last error', 'Why does this work?'];

export default function Tutor({ mission, step, getCode, result, account, onClose }) {
  const [talk, setTalk] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [talk, busy]);
  const ask = async (question) => {
    if (!question.trim() || busy) return;
    const history = talk;
    setTalk([...talk, { role: 'user', text: question }]);
    setText(''); setError(''); setBusy(true);
    const failed = result?.checks?.find((c) => !c.ok);
    const output = result ? result.error || result.crash || (failed ? `${failed.name}: expected ${failed.want ?? ''}, got ${failed.got ?? failed.msg ?? ''}` : `All checks passed. Output:\n${result.out}`) : '';
    try {
      const r = await fetch('/api/tutor', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${await idToken()}` }, body: JSON.stringify({ mission: mission.id, step, code: getCode(), output, question, history }) });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error);
      setTalk((t) => [...t, { role: 'assistant', text: data.answer }]);
    } catch (e) { setError(e.message || 'The tutor did not answer. Check your connection.'); setTalk(history); setText(question); }
    setBusy(false);
  };
  return (
    <div className="ws-tutor" data-testid="tutor">
      {!account.user ? (
        <>
          <p>The tutor is free. It needs a sign-in, so that nobody can use up the budget for everybody else.</p>
          <div className="actions"><button className="btn" onClick={account.askSignIn}>Sign in with Google</button></div>
        </>
      ) : (
        <>
          {!talk.length && <p>I can see the task and your code. I give hints, not solutions. I am an AI, so I can be wrong: run the code and check.</p>}
          <div className="talk" aria-live="polite">
            {talk.map((t, i) => <div key={i} className={t.role}><Md text={t.text} /></div>)}
            {busy && <p className="note" role="status">Thinking…</p>}
            <span ref={end} />
          </div>
          {error && <p className="exp is-bad" role="alert">{error}</p>}
          <div className="chips">{CHIPS.map((c) => <button key={c} disabled={busy} onClick={() => ask(c)}>{c}</button>)}</div>
          <form onSubmit={(e) => { e.preventDefault(); ask(text); }}>
            <input type="text" value={text} maxLength={500} onChange={(e) => setText(e.target.value)} aria-label="Your question" placeholder="Ask about this mission" />
            <button className="btn small" disabled={busy || !text.trim()}>Ask</button>
          </form>
        </>
      )}
      <p><button className="linklike" onClick={onClose}>Back to the mission</button></p>
    </div>
  );
}
