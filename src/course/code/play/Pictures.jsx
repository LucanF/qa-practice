// More "Play" screens: inside the memory, number line, bits, search, sort, streams, and the SQL tables.
import { useLayoutEffect, useRef, useState } from 'react';
import { STATIONS, cell, fill, flow, joined, numbersOf, outputOf, partnerOf, printedIn, sceneOf, searchOf, sortedBy, sortingOf } from './kinds.js';
import { Printer, useFly } from './parts.jsx';

const Say = ({ text }) => text.split('`').map((t, i) => (i % 2 ? <code key={i}>{t}</code> : t));
const Token = ({ v }) => <span className={`pl-token ${/^["']/.test(v) ? 'text' : v === 'null' ? 'nothing' : 'int'}`}>{String(v)}</span>;

function Thing({ id, t }) {
  let inside;
  if (Array.isArray(t)) inside = t.length ? <ol className="cells">{t.map((v, i) => <li key={i}><Token key={v} v={v} /><small>{i}</small></li>)}</ol> : <p className="empty">empty</p>;
  else if (t.pile) inside = t.pile.length ? <ol className="pile">{[...t.pile].reverse().map((v, i) => <li key={t.pile.length - i}><Token v={v} /></li>)}</ol> : <p className="empty">empty</p>;
  else if (t.map) inside = <dl>{Object.entries(t.map).map(([k, v]) => <div key={k}><dt>{k}</dt><dd key={v}><Token v={v} /></dd></div>)}</dl>;
  else { const { is, ...fields } = t; inside = <><b className="is">{is}</b><dl>{Object.entries(fields).map(([k, v]) => <div key={k}><dt>{k}</dt><dd key={v}><Token v={v} /></dd></div>)}</dl></>; }
  return <div className="thing" data-to={id}>{inside}</div>;
}

/** Arrows from the names to the things, measured after each change. */
function useArrows(dep) {
  const root = useRef(null);
  const [paths, setPaths] = useState([]);
  useLayoutEffect(() => {
    const draw = () => {
      if (!root.current) return;
      const base = root.current.getBoundingClientRect();
      setPaths([...root.current.querySelectorAll('[data-from]')].map((el) => {
        const to = root.current.querySelector(`[data-to="${el.dataset.from}"]`);
        if (!to) return null;
        const a = el.getBoundingClientRect();
        const b = to.getBoundingClientRect();
        const [x1, y1, x2, y2] = [a.left + a.width / 2 - base.left, a.top + a.height / 2 - base.top, b.left - base.left - 7, b.top + Math.min(26, b.height / 2) - base.top];
        return `M${x1} ${y1} C${x1 + 34} ${y1} ${x2 - 26} ${y2} ${x2} ${y2}`;
      }).filter(Boolean));
    };
    draw();
    if (!root.current) return undefined;
    const watch = new ResizeObserver(draw);
    watch.observe(root.current);
    return () => watch.disconnect();
  }, [dep]);
  return [root, paths];
}

export function Memory({ s, value, missed, act }) {
  const [root, paths] = useArrows(value);
  const step = s.steps[value];
  const { names, things, pile } = sceneOf(s, value);
  const last = s.steps[value - 1]?.line;
  const wide = s.steps.some((x) => x.options.some((o) => o.length > 14));
  return (
    <div className="pl-split">
      <div>
        <pre className="pl-code small">{s.code.split('\n').map((l, i) => <span key={i} className={`row${(step ? step.line : last) === i ? ' now' : ''}`}>{l || ' '}</span>)}</pre>
        {step && (
          <div className="pl-ask" key={value}>
            <p><Say text={step.q} /></p>
            <div className={`pl-pool${wide ? '' : ' row'}`}>{step.options.map((o, k) => <button key={o} data-pick={k} className={`${wide ? 'pl-card' : 'pl-token int'}${missed === k ? ' jam' : ''}`} onClick={() => act(k)}>{o}</button>)}</div>
          </div>
        )}
      </div>
      <div>
        {pile.length > 0 && <ol className="pl-calls" aria-label="Methods that are running, the newest on top">{[...pile].reverse().map((f, i) => <li key={pile.length - i} className={i ? undefined : 'top'}>{f}</li>)}</ol>}
        {(Object.keys(names).length > 0 || Object.keys(things).length > 0) && (
          <div className="pl-memory" ref={root}>
            <div className="names">{Object.entries(names).map(([k, v]) => <div key={k}><b>{k}</b>{String(v)[0] === '#' ? <i data-from={v.slice(1)} role="img" aria-label={`points to thing ${v.slice(1)}`} /> : <Token key={v} v={v} />}</div>)}</div>
            <div className="things">{Object.entries(things).map(([k, t]) => <Thing key={k} id={k} t={t} />)}</div>
            <svg aria-hidden="true"><defs><marker id="pl-tip" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8z" /></marker></defs>{paths.map((d) => <path key={d} d={d} markerEnd="url(#pl-tip)" />)}</svg>
          </div>
        )}
        {(s.steps.some((x) => x.out !== undefined) || s.crash) && <Printer out={printedIn(s, value)} bad={false} />}
        {s.crash && !step && <p className="pl-crash">✕ {s.crash}</p>}
      </div>
    </div>
  );
}

export function Line({ s, value, beat, phase, act }) {
  const seen = phase === 'ask' ? 0 : beat;
  return (
    <div className="pl-line">
      <pre className="pl-code"><span className="row">{s.cond}</span></pre>
      <div className="numbers" role="group" aria-label={`Numbers for ${s.v}`}>
        {numbersOf(s).map((n, i) => {
          const yes = s.goal.includes(n);
          const wrong = i < seen && yes !== value.includes(n);
          return <button key={n} data-pick={n} aria-pressed={value.includes(n)} className={wrong ? 'wrong' : undefined} onClick={() => act(n)}><b>{n}</b><small className={i < seen ? String(yes) : undefined}>{i < seen ? String(yes) : ' '}</small></button>;
        })}
      </div>
      <p className="note">Tap a number to turn it on or off.</p>
    </div>
  );
}

export function Bits({ s, value, act }) {
  return (
    <div className="pl-bits">
      <div className="lamps">{s.places.map((p) => <button key={p} data-pick={p} aria-pressed={value.includes(p)} onClick={() => act(p)} aria-label={`The light worth ${p}`}><small>{p}</small><b key={value.includes(p)}>{value.includes(p) ? 1 : 0}</b></button>)}</div>
      <p className="sum">{value.length ? [...value].sort((a, b) => b - a).join(' + ') : '0'} = <b>{value.reduce((a, b) => a + b, 0)}</b> <span>you want {s.goal}</span></p>
    </div>
  );
}

export function Halve({ s, value, missed, act }) {
  const all = searchOf(s);
  const step = all[value];
  const done = all.slice(0, value);
  const open = new Map(done.filter((x) => x.open).map((x) => [x.x, x.got]));
  const out = (i) => done.some((x) => !x.open && (x.x === 'left' ? i >= x.low && i <= x.mid : i <= x.high && i >= x.mid));
  return (
    <div className="pl-halve">
      <p className="goal">You look for <Token v={s.find} /></p>
      <div className="boxes" role="group" aria-label="Boxes, sorted from small to large">
        {s.data.map((n, i) => <button key={i} data-pick={i} disabled={!step?.open || out(i)} onClick={() => act(i)} className={`${open.has(i) ? 'open' : ''}${out(i) ? ' out' : ''}${open.get(i) === s.find ? ' hit' : ''}${missed === i ? ' jam' : ''}`} aria-label={`Box ${i}${open.has(i) ? `: ${n}` : ''}`}>{open.has(i) ? n : '?'}</button>)}
      </div>
      <div className="pl-ask">{step && (step.open ? <p>Which box do you open?</p> : <><p>It is {step.got}. Which side do you throw away?</p><div className="pl-pool row"><button className={`pl-card${missed === 'left' ? ' jam' : ''}`} data-pick="left" onClick={() => act('left')}>◀ the left side</button><button className={`pl-card${missed === 'right' ? ' jam' : ''}`} data-pick="right" onClick={() => act('right')}>the right side ▶</button></div></>)}</div>
    </div>
  );
}

export function Bubble({ s, value, missed, act }) {
  const root = useFly(value);
  const all = sortingOf(s);
  const step = all[value];
  const rests = step ? s.data.length - 1 - step.end : s.data.length;
  return (
    <div className="pl-bubble" ref={root}>
      <div className="line">{sortedBy(s, value).map((k, i) => <span key={k} data-fly={`n${k}`} className={`pl-token big${step && (i === step.i || i === step.i + 1) ? ' int' : ''}${i >= s.data.length - rests ? ' rest' : ''}`}>{s.data[k]}</span>)}</div>
      {step && <div className="pl-ask"><p>{step.a} and {step.b}: swap them?</p><div className="pl-pool row"><button className={`pl-card${missed === 'swap' ? ' jam' : ''}`} data-pick="swap" onClick={() => act('swap')}>⇄ Swap</button><button className={`pl-card${missed === 'leave' ? ' jam' : ''}`} data-pick="leave" onClick={() => act('leave')}>Leave them</button></div></div>}
      <p className="note">{Math.min(value + 1, all.length)} of {all.length} looks</p>
    </div>
  );
}

export function Stream({ s, value, beat, phase, act }) {
  const root = useFly(value.join());
  const lists = flow(s, value);
  const shown = phase === 'ask' ? 1 : beat;
  const Row = ({ list, on }) => <div className={`values${on ? '' : ' wait'}`}>{on ? (list.length ? list.map((v, i) => <span key={i} className="pl-token int">{v}</span>) : <span className="note">nothing left</span>) : <span aria-hidden="true">·</span>}</div>;
  return (
    <div className="pl-split" ref={root}>
      <div className="pl-stream">
        <Row list={lists[0]} on />
        {Array.from({ length: s.slots }, (_, i) => (
          <div key={i}>
            {value[i] !== undefined ? <button className="pl-card" data-fly={`m${value[i]}`} onClick={() => act(value[i])} aria-label={`${STATIONS[s.pool[value[i]]].code}. Tap to take it out.`}>{STATIONS[s.pool[value[i]]].code}</button> : <span className="hole">station {i + 1}</span>}
            <Row list={lists[i + 1] || []} on={value[i] !== undefined && shown > i + 1} />
          </div>
        ))}
      </div>
      <div>
        <p className="goal">You want {s.goal.map((v, i) => <span key={i} className="pl-token int">{v}</span>)}</p>
        <div className="pl-pool" aria-label="Stations to choose from">{s.pool.map((m, k) => (value.includes(k) ? <span key={k} className="gone" aria-hidden="true"><b>{STATIONS[m].code}</b><small>{STATIONS[m].about}</small></span> : <button key={k} data-pick={k} className="pl-card" data-fly={`m${k}`} onClick={() => act(k)}><b>{STATIONS[m].code}</b><small>{STATIONS[m].about}</small></button>))}</div>
      </div>
    </div>
  );
}

const Cell = ({ v }) => <td>{v === null || v === 'NULL' ? <em>NULL</em> : String(v)}</td>;
function Grid({ name, cols, data, row, className = '' }) {
  return (
    <figure className={`pl-table ${className}`}>
      <figcaption>{name}</figcaption>
      <div className="scroll"><table><thead><tr>{row?.head}{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead><tbody>{data.map((r, i) => <tr key={i} {...row?.props?.(i)}>{row?.lead?.(i)}{r.map((v, k) => <Cell key={k} v={v} />)}</tr>)}</tbody></table></div>
    </figure>
  );
}
const read = (text) => { const [head, ...rows] = text.split('\n'); return { cols: head.split('|'), data: rows.map((r) => r.split('|')) }; };
const Result = ({ name, text, className }) => (text === undefined ? <figure className={`pl-table ${className}`}><figcaption>{name}</figcaption><p className="empty">Not run yet</p></figure> : text === '' ? <figure className={`pl-table ${className}`}><figcaption>{name}</figcaption><p className="empty">No rows</p></figure> : <Grid name={name} {...read(text)} className={className} />);

export function Rows({ s, value, beat, phase, act }) {
  const seen = phase === 'ask' ? 0 : beat;
  const row = {
    head: <th><span className="visually-hidden">In the result</span></th>,
    props: (i) => ({ onClick: () => act(i), className: `${value.includes(i) ? 'on' : ''}${i < seen ? (s.goal.includes(i) === value.includes(i) ? ' right' : ' wrong') : ''}${phase === 'run' && i === seen ? ' now' : ''}`, 'data-pick': i }),
    lead: (i) => <td className="tick"><input type="checkbox" checked={value.includes(i)} onChange={() => {}} aria-label={`Row ${i + 1}: ${s.table.data[i].map(cell).join(', ')}`} /></td>,
  };
  return (
    <div className="pl-rows">
      <pre className="pl-code">{(s.show || s.sql).split('\n').map((l, i) => <span key={i} className="row">{l}</span>)}</pre>
      <Grid name={s.table.name} cols={s.table.cols} data={s.table.data} row={row} className="pick" />
    </div>
  );
}

export function Query({ s, value, phase, act }) {
  const ran = phase !== 'ask';
  const text = outputOf(s, value);
  const bad = ran && text[0] === '!';
  return (
    <div className="pl-split pl-query">
      <div>
        <pre className="pl-code pl-switches">{s.code.split('\n').map((l, i) => (
          <span key={i} className="row">{l.split(/\{(\d)\}/).map((part, k) => (k % 2 ? <button key={k} className="pl-knob" onClick={() => act(Number(part))} aria-label={`${s.knobs[part][value[part]].trim() || 'nothing'}. Tap to change.`}><b key={value[part]}>{s.knobs[part][value[part]].trim() || '…'}</b><i aria-hidden="true">⇅</i></button> : part))}</span>
        ))}</pre>
        {s.tables.map((t) => <Grid key={t.name} name={t.name} cols={t.cols} data={t.data} className="source" />)}
      </div>
      <div className="pl-results">
        <Result name="You want this" text={s.goal} className="want" />
        {bad ? <figure className="pl-table got"><figcaption>You get</figcaption><p className="empty stopped">✕ {text.slice(1)}</p></figure> : <Result key={ran ? fill(s, value) : ''} name="You get" text={ran && phase !== 'run' ? text : undefined} className="got" />}
      </div>
    </div>
  );
}

export function Match({ s, value, missed, act }) {
  const done = value >= s.left.data.length;
  const right = {
    props: (i) => ({ onClick: () => act(i), 'data-pick': i, className: missed === i ? 'wrong' : undefined }),
    head: <th><span className="visually-hidden">Choose</span></th>,
    lead: (i) => <td className="tick"><button disabled={done} aria-label={`Row ${i + 1}: ${s.right.data[i].map(cell).join(', ')}`} onClick={(e) => { e.stopPropagation(); act(i); }}>◀</button></td>,
  };
  const rows = joined(s, value);
  return (
    <div className="pl-match">
      <div className="pair">
        <Grid name={`${s.left.name} ${s.left.as}`} cols={s.left.cols} data={s.left.data} row={{ props: (i) => ({ className: i === value ? 'now' : i < value ? `past${partnerOf(s, i) < 0 && !s.keep ? ' lost' : ''}` : undefined }) }} />
        <div><Grid name={`${s.right.name} ${s.right.as}`} cols={s.right.cols} data={s.right.data} row={right} className="pick" />
          <button className={`pl-card nobody${missed === -1 ? ' jam' : ''}`} data-pick="-1" disabled={done} onClick={() => act(-1)}>Nobody fits</button></div>
      </div>
      <Grid name={s.keep ? 'The result of the LEFT JOIN' : 'The result of the JOIN'} cols={s.show.map((c) => c.split('.')[1])} data={rows} className="got" />
    </div>
  );
}
