// Theory in bites: one picture, one idea, one small thing to do. Nothing else on the screen.
import { useEffect, useMemo, useRef, useState } from 'react';
import { react } from '../../lib/mascot.js';
import Md from './Md.jsx';
import { shuffled } from './shuffle.js';

const key = (i) => String.fromCharCode(65 + i);

export function Pick({ d, onDone }) {
  const [wrong, setWrong] = useState([]);
  const [right, setRight] = useState(false);
  const choose = (i, el) => {
    if (i === d.a) { setRight(true); react('happy', el); onDone(); } else { setWrong([...wrong, i]); react('sad', el, 'Not this one.'); }
  };
  return (
    <div className="opts">
      {d.options.map((o, i) => (
        <button key={i} className={`opt${right && i === d.a ? ' ok' : wrong.includes(i) ? ' bad' : ''}`} disabled={right || wrong.includes(i)} onClick={(e) => choose(i, e.currentTarget)}><b aria-hidden="true">{key(i)}</b><span>{o}</span></button>
      ))}
    </div>
  );
}

function Sort({ d, onDone }) {
  const [at, setAt] = useState(0);
  const [miss, setMiss] = useState([]);
  const item = d.items[at];
  const drop = (b, el) => {
    if (b !== item[1]) { setMiss([...miss, b]); react('sad', el, 'Try another box.'); return; }
    setMiss([]);
    setAt(at + 1);
    react('happy', el);
    if (at + 1 === d.items.length) onDone();
  };
  return (
    <div className="sorter">
      <p className="sort-now" aria-live="polite">{item ? <><small>{at + 1} of {d.items.length}</small> {item[0]}</> : 'All sorted ✓'}</p>
      <div className="buckets">
        {d.buckets.map((b, i) => (
          <div key={b} className="bucket">
            <button className={`btn ghost${miss.includes(i) ? ' missed' : ''}`} disabled={!item || miss.includes(i)} onClick={(e) => drop(i, e.currentTarget)}>{b}</button>
            <ul>{d.items.slice(0, at).filter((x) => x[1] === i).map((x) => <li key={x[0]}>{x[0]}</li>)}</ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function Order({ d, onDone }) {
  const mix = useMemo(() => shuffled(d.items, d.q + d.items[0]), [d]);
  const [at, setAt] = useState(0);
  const [bad, setBad] = useState(null);
  const tap = (i, el) => {
    if (i !== at) { setBad(i); react('sad', el, at ? 'Not yet. What comes next?' : 'What comes first?'); return; }
    setBad(null);
    setAt(at + 1);
    react('happy', el);
    if (at + 1 === d.items.length) onDone();
  };
  return (
    <div className="opts">
      <p className="note">Tap them in the right order.</p>
      {mix.map((i) => <button key={i} className={`opt${i < at ? ' ok' : bad === i ? ' miss' : ''}`} disabled={i < at} onClick={(e) => tap(i, e.currentTarget)}><b aria-hidden="true">{i < at ? i + 1 : '?'}</b><span>{d.items[i]}</span></button>)}
    </div>
  );
}

function Spot({ d, onDone }) {
  const [on, setOn] = useState([]);
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState(false);
  const total = d.items.filter((x) => x[1]).length;
  const check = (el) => {
    const extra = on.filter((i) => !d.items[i][1]).length;
    const missing = total - (on.length - extra);
    if (!extra && !missing) { setOk(true); setMsg(''); react('happy', el); onDone(); return; }
    setMsg([extra && `${extra} of your choices ${extra === 1 ? 'does' : 'do'} not belong here.`, missing && `${missing} still missing.`].filter(Boolean).join(' '));
    react('sad', el);
  };
  return (
    <>
      <div className="opts">
        <p className="note">Choose all that fit, then check.</p>
        {d.items.map(([t, good], i) => (
          <button key={t} role="checkbox" aria-checked={on.includes(i)} className={`opt${ok && good ? ' ok' : on.includes(i) ? ' sel' : ''}`} disabled={ok} onClick={() => { setOn(on.includes(i) ? on.filter((x) => x !== i) : [...on, i]); setMsg(''); }}><b aria-hidden="true">{on.includes(i) ? '✓' : ''}</b><span>{t}</span></button>
        ))}
      </div>
      {!ok && <div className="actions"><button className="btn" disabled={!on.length} onClick={(e) => check(e.currentTarget)}>Check</button><span className="badtext" role="status">{msg}</span></div>}
    </>
  );
}
const PLAY = { pick: Pick, sort: Sort, order: Order, spot: Spot };

export default function CardsMission({ mission, onWin, children }) {
  const [at, setAt] = useState(0);
  const [done, setDone] = useState(false);
  const [over, setOver] = useState(false);
  const next = useRef(null);
  const top = useRef(null);
  const card = mission.cards[at];
  const Play = PLAY[card.do.type];
  const last = at === mission.cards.length - 1;
  useEffect(() => { if (done) next.current?.focus({ preventScroll: true }); if (done) next.current?.scrollIntoView({ block: 'nearest' }); }, [done]);
  const forward = () => {
    if (last) { setOver(true); onWin(next.current); return; }
    setAt(at + 1);
    setDone(false);
    top.current?.scrollIntoView({ block: 'start' });
  };
  if (over) return <div className="flash">{children}</div>;
  return (
    <div className="flash" ref={top}>
      <p className="steps" aria-label={`Card ${at + 1} of ${mission.cards.length}`}>{mission.cards.map((_, i) => <i key={i} className={i < at ? 'past' : i === at ? 'now' : undefined} />)}</p>
      <div className="flash-card" key={at}>
        <pre className="show">{card.show}</pre>
        <Md text={card.say} />
        {card.more && <details><summary>A little more</summary><Md text={card.more} /></details>}
      </div>
      <h3 className="todo">{card.do.q}</h3>
      <Play key={`do-${at}`} d={card.do} onDone={() => setDone(true)} />
      {done && (
        <div className="exp is-ok"><Md text={card.do.why} /><button ref={next} className="btn" onClick={forward}>{last ? 'Finish' : 'Next card'}</button></div>
      )}
    </div>
  );
}
