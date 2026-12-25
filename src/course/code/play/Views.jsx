// What the "Play" screens look like. Each view draws its state and reports taps with act(). Only transform and opacity move.
import { useLayoutEffect, useMemo, useRef } from 'react';
import { shuffled } from '../../ui/shuffle.js';
import { KINDS, MACHINES, belt, folded, outputOf, printedBy } from './kinds.js';

/** Things with the same data-fly glide from their old place to the new one. */
function useFly(dep) {
  const root = useRef(null);
  const old = useRef(new Map());
  useLayoutEffect(() => {
    const now = new Map();
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const base = root.current.getBoundingClientRect();
    for (const el of root.current.querySelectorAll('[data-fly]')) {
      for (const a of el.getAnimations()) if (a.id === 'fly') a.cancel();
      const r = el.getBoundingClientRect();
      const at = { x: r.left - base.left, y: r.top - base.top };
      const was = old.current.get(el.dataset.fly);
      now.set(el.dataset.fly, at);
      if (still || !was || Math.abs(was.x - at.x) + Math.abs(was.y - at.y) < 2) continue;
      el.animate([{ transform: `translate(${was.x - at.x}px, ${was.y - at.y}px)`, zIndex: 3 }, { transform: 'none', zIndex: 3 }], { id: 'fly', duration: 420, easing: 'cubic-bezier(.3, .9, .3, 1.1)' });
    }
    old.current = now;
  }, [dep]);
  return root;
}

const Printer = ({ out, bad, idle }) => (
  <figure className={`pl-printer${bad ? ' bad' : ''}`}>
    <figcaption>The printer</figcaption>
    <div className="slot" aria-hidden="true"><i /></div>
    <div className="paper" aria-live="polite">{bad ? <p className="stopped">✕ Java does not start</p> : out.length ? out.map((l, i) => <p key={i}>{l}</p>) : <p className="empty">{idle || ' '}</p>}</div>
  </figure>
);
const Wanted = ({ text }) => <figure className="pl-wanted"><figcaption>You want this</figcaption><div className="paper">{text.split('\n').map((l, i) => <p key={i}>{l}</p>)}</div></figure>;

function Order({ s, value, beat, phase, act }) {
  const root = useFly(value.join());
  const pool = useMemo(() => shuffled(s.cards, s.title), [s]);
  const stop = KINDS.order.stop(s, value);
  const ran = phase === 'run' || phase === 'ok' || phase === 'bad';
  const bad = ran && stop >= 0;
  const out = ran && !bad ? printedBy(s, value.slice(0, beat)) : [];
  return (
    <div className="pl-split pl-order" ref={root}>
      <div>
        <ol className="pl-program" aria-label="Your program">
          {s.cards.map((_, i) => (
            <li key={i} className={bad && i === stop ? 'bad' : phase === 'run' && i === beat - 1 ? 'now' : undefined}>
              {value[i] !== undefined ? <button className="pl-card" data-fly={value[i]} onClick={() => act(value[i])} aria-label={`Line ${i + 1}: ${s.cards[value[i]].code}. Tap to take it out.`}>{s.cards[value[i]].code}</button> : <span className="hole" aria-hidden="true" />}
            </li>
          ))}
        </ol>
        <div className="pl-pool" aria-label="Instructions to choose from">{pool.filter((k) => !value.includes(k)).map((k) => <button key={k} className="pl-card" data-fly={k} onClick={() => act(k)}>{s.cards[k].code}</button>)}</div>
      </div>
      <div className="pl-papers"><Wanted text={s.goal} /><Printer out={out} bad={bad} /></div>
    </div>
  );
}

function Knobs({ s, value, beat, phase, act }) {
  const ran = phase !== 'ask';
  const text = outputOf(s, value);
  const bad = ran && text[0] === '!';
  return (
    <div className="pl-split">
      <pre className="pl-code pl-switches">{s.code.split('\n').map((l, i) => (
        <span key={i} className="row">{l.split(/\{(\d)\}/).map((part, k) => (k % 2 ? <button key={k} className="pl-knob" onClick={() => act(Number(part))} aria-label={`${s.knobs[part][value[part]]}. Tap to change.`}><b key={value[part]}>{s.knobs[part][value[part]]}</b><i aria-hidden="true">⇅</i></button> : part))}</span>
      ))}</pre>
      <div className="pl-papers"><Wanted text={s.goal} /><Printer out={ran && !bad ? text.split('\n').slice(0, beat) : []} bad={bad} /></div>
    </div>
  );
}

const show = (x) => (x.type === 'text' ? `"${x.v}"` : x.type === 'double' && Number.isInteger(x.v) ? `${x.v}.0` : String(x.v));
function Pipe({ s, value, beat, phase, act }) {
  const root = useFly(`${value.join()}-${beat}-${phase}`);
  const stops = belt(s, value);
  const at = phase === 'ask' ? 0 : Math.max(0, Math.min(beat - 1, stops.length - 1));
  const jam = phase !== 'ask' && stops[at] === null;
  const token = stops[at] || stops[at - 1];
  const Token = <span key="token" data-fly="token" className={`pl-token ${token.type}${jam ? ' jam' : ''}`}>{show(token)}</span>;
  const over = phase === 'ok' || (phase === 'bad' && !jam);
  return (
    <div ref={root}>
      <div className="pl-belt">
        <div className="stop"><small>typed</small><div className="on">{at === 0 && Token}</div></div>
        {Array.from({ length: s.slots }, (_, i) => (
          <div key={i} className={`stop machine${at === i + 1 && phase !== 'ask' ? ' busy' : ''}`}>
            {value[i] !== undefined ? <button className="pl-card" data-fly={`m${value[i]}`} onClick={() => act(value[i])} aria-label={`${MACHINES[s.pool[value[i]]].name}. Tap to take it off the belt.`}><b>{MACHINES[s.pool[value[i]]].name}</b><small>{MACHINES[s.pool[value[i]]].about}</small></button> : <span className="hole">machine {i + 1}</span>}
            <div className="on">{at === i + 1 && !over && Token}</div>
          </div>
        ))}
        <div className="stop"><small>you want {s.goal}</small><div className="on">{over && at > 0 && Token}</div></div>
      </div>
      <div className="pl-pool row" aria-label="Machines to choose from">{s.pool.map((m, k) => (value.includes(k) ? <span key={k} className="gone" aria-hidden="true"><b>{MACHINES[m].name}</b><small>{MACHINES[m].about}</small></span> : <button key={k} className="pl-card" data-fly={`m${k}`} onClick={() => act(k)}><b>{MACHINES[m].name}</b><small>{MACHINES[m].about}</small></button>))}</div>
      <p className="pl-key"><span className="pl-token text">"text"</span> <span className="pl-token int">number</span></p>
    </div>
  );
}

function Share({ s, value, phase, act }) {
  const full = Math.floor(value / s.per);
  const rest = value % s.per;
  return (
    <div className="pl-share">
      <div className="boxes" role="img" aria-label={`${full} full boxes of ${s.per}, and ${rest} left over`}>
        {Array.from({ length: full }, (_, b) => <span key={b} className="tray">{Array.from({ length: s.per }, (_, i) => <i key={i} />)}</span>)}
        {rest > 0 && <span className="loose">{Array.from({ length: rest }, (_, i) => <i key={i} />)}</span>}
      </div>
      <label>{value} {s.thing}<input type="range" min="0" max={s.max} value={value} disabled={phase === 'ok'} onChange={(e) => act(Number(e.target.value))} /></label>
      <p className="sums"><code>{value} / {s.per} = <b key={`f${full}`}>{full}</b></code><code>{value} % {s.per} = <b className="rest" key={`r${rest}`}>{rest}</b></code></p>
    </div>
  );
}

function Boxes({ s, value, missed, act }) {
  const root = useFly(value);
  const step = s.steps[value];
  const done = s.steps.slice(0, value);
  const names = [...new Set(s.steps.filter((x) => x.box).map((x) => x.box))];
  const inside = (name, until) => done.slice(0, until).findLastIndex((x) => x.box === name);
  const text = (i) => s.steps[i].options[s.steps[i].a];
  return (
    <div ref={root}>
      <div className="pl-split">
        <div>
          <pre className="pl-code">{s.code.split('\n').map((l, i) => <span key={i} className={`row${step?.line === i ? ' now' : i < (step?.line ?? 99) ? ' past' : ''}`}>{l}</span>)}</pre>
          {step && (
            <div className="pl-ask" key={value}>
              <p>{step.q.split('`').map((t, i) => (i % 2 ? <code key={i}>{t}</code> : t))}</p>
              <div className="pl-pool row">{step.options.map((o, k) => <button key={o} className={`pl-token int${missed === k ? ' jam' : ''}`} data-fly={k === step.a ? `t${value}` : undefined} onClick={() => act(k)}>{o}</button>)}</div>
            </div>
          )}
        </div>
        <div className="pl-shelf">
          <div className="pl-boxes">
            {names.map((name) => {
              const i = inside(name, value);
              const before = i >= 0 ? inside(name, i) : -1;
              return (
                <div key={name} className={`pl-box${i < 0 ? ' none' : ''}`} role="img" aria-label={i < 0 ? `No box ${name} yet` : `Box ${name} holds ${text(i)}`}>
                  <div className="in">{i >= 0 && <span className="pl-token int" data-fly={`t${i}`} key={i}>{text(i)}</span>}{before >= 0 && i === value - 1 && <span className="pl-token int out" key={`o${i}`}>{text(before)}</span>}</div>
                  <b>{name}</b>
                </div>
              );
            })}
          </div>
          <Printer out={done.filter((x) => x.out).map((x) => x.options[x.a])} />
        </div>
      </div>
    </div>
  );
}

function Sort({ s, value, missed, act }) {
  const root = useFly(value);
  const item = s.items[value];
  return (
    <div ref={root} className="pl-sort">
      <div className="belt" aria-live="polite">{item ? <span key={value} data-fly={`i${value}`} className={`pl-token big${missed !== null ? ' jam' : ''}`}>{item.text}</span> : <span className="note">All sorted</span>}{s.items.slice(value + 1).map((_, i) => <i key={i} aria-hidden="true" />)}</div>
      <div className="bins" style={{ '--n': s.bins.length }}>
        {s.bins.map((b, k) => (
          <button key={b} className={missed === k ? 'miss' : undefined} disabled={!item} onClick={() => act(k)} aria-label={`${b}: ${s.about[k]}`}>
            <span className="name"><b>{b}</b><small>{s.about[k]}</small></span>
            <span className="held">{s.items.slice(0, value).map((x, i) => x.bin === k && <span key={i} data-fly={`i${i}`} className={`pl-token ${s.tints?.[k] || ''}`}>{x.text}</span>)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const isOp = (t) => /^[-+*/%]$/.test(t);
function Fold({ s, value, missed, act }) {
  return (
    <div className="pl-fold">
      {Array.from({ length: value + 1 }, (_, n) => {
        const now = n === value;
        const made = n > 0 ? s.steps[n - 1].gives : null;
        const open = now && n < s.steps.length;
        return (
          <div key={n} className={now ? 'line now' : 'line'}>
            {folded(s, n).map((t, i) => (isOp(t)
              ? open ? <button key={i} className={missed === i ? 'op jam' : 'op'} onClick={() => act(i)} aria-label={`Do this one: ${folded(s, n)[i - 1]} ${t} ${folded(s, n)[i + 1]}`}>{t}</button> : <span key={i} className={n < s.steps.length && s.steps[n].hit === i ? 'op used' : 'op'}>{t}</span>
              : <span key={i} className={t === '(' || t === ')' ? 'bracket' : `pl-token ${t[0] === '"' ? 'text' : 'int'}${t === made ? ' made' : ''}`}>{t}</span>))}
          </div>
        );
      })}
    </div>
  );
}

function Spot({ s, value, missed, act }) {
  const ask = s.asks[value];
  const found = s.asks.slice(0, value).map((a) => a.a);
  return (
    <>
      <pre className={`pl-code pl-spot${s.message ? ' message' : ''}`}>
        {s.rows.map((r, y) => {
          const fixed = !ask && s.fixed?.[y];
          const parts = r.split('|');
          const lead = parts[0].match(/^\s*/)[0];
          return (
            <span key={y} className="row">
              {!s.message && <i className="no" aria-hidden="true">{y + 1}</i>}
              {fixed ? <span className="repaired">{fixed}</span> : <>{lead}{parts.map((t, x) => {
                const id = `${y}.${x}`;
                const word = x ? t : t.slice(lead.length);
                return word.trim() ? <button key={x} className={found.includes(id) ? 'found' : missed === id ? 'jam' : undefined} disabled={!ask} onClick={() => act(id)}>{word}</button> : word;
              })}</>}
            </span>
          );
        })}
      </pre>
      {ask && <div className="pl-ask" key={value}><p>{ask.q.split('**').map((t, i) => (i % 2 ? <b key={i}>{t}</b> : t))}</p></div>}
    </>
  );
}

const Recap = ({ s }) => <dl className="pl-recap">{s.rows.map((r, i) => <div key={r.code} style={{ '--i': i }}><dt>{r.see}</dt><dd><code>{r.code}</code></dd></div>)}</dl>;

export const VIEWS = { order: Order, knobs: Knobs, pipe: Pipe, share: Share, boxes: Boxes, sort: Sort, fold: Fold, spot: Spot, recap: Recap };
