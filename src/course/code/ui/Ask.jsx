// One question with code and possible outputs. Used for the guess, for a quick fix and for the daily check.
import { useMemo, useState } from 'react';
import Md from '../../ui/Md.jsx';
import { shuffled } from '../../ui/shuffle.js';

export default function Ask({ ask, showCode = true, onAnswer, children }) {
  const order = useMemo(() => shuffled(ask.options, ask.code), [ask]);
  const [picked, setPicked] = useState(null);
  const right = picked === ask.a;
  const Shown = ask.fixed ? 'span' : 'pre';
  return (
    <div className="ws-ask">
      {showCode && <pre className="snippet"><code>{ask.code}</code></pre>}
      <Md text={ask.q || 'What will it print?'} />
      <div className="opts" role="group" aria-label="Your guess">
        {order.map((k, n) => (
          <button key={k} className={`opt${picked === null ? '' : k === ask.a ? ' ok' : k === picked ? ' bad' : ''}`} disabled={picked !== null} onClick={() => { setPicked(k); onAnswer(k === ask.a); }}>
            <b aria-hidden="true">{'ABCD'[n]}</b><Shown>{ask.options[k].replaceAll('`', '')}</Shown>
          </button>
        ))}
      </div>
      <div aria-live="polite">{picked !== null && <div className={`exp ${right ? 'is-ok' : 'is-bad'}`} data-testid="answer" data-right={right}><strong>{right ? 'Yes.' : 'Not this time.'}</strong><Md text={ask.why} />{children?.(right)}</div>}</div>
    </div>
  );
}
