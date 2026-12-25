// The daily check: at most three short questions about things you have already learned.
import { useEffect, useRef, useState } from 'react';
import { progress, useProgress } from '../../lib/progress.js';
import Ask from '../code/ui/Ask.jsx';
import Md from '../ui/Md.jsx';
import { missionFor } from '../code/learn.js';
import { CONCEPTS } from './concepts.js';
import { answered, askOf, dayNumber, dueToday, stateOf, STATES } from './healer.js';

export function Skills() {
  const p = useProgress();
  const met = Object.keys(CONCEPTS).filter((id) => p.skills?.[id]);
  if (!met.length) return null;
  const count = (s) => met.filter((id) => stateOf(p.skills[id]) === s).length;
  return (
    <details className="skills-list">
      <summary>What sticks: {count('solid')} solid, {count('learning')} learning, {count('care')} need{count('care') === 1 ? 's' : ''} care</summary>
      <ul>{met.map((id) => { const s = stateOf(p.skills[id]); const m = missionFor(id); return <li key={id} className={s}><a href={`#/code/${m.id}`}>{CONCEPTS[id].name}</a> <small>{STATES[s]}</small></li>; })}</ul>
    </details>
  );
}

export default function Checkup() {
  const [list] = useState(() => dueToday(progress.get().skills, dayNumber()));
  const [n, setN] = useState(0);
  const [right, setRight] = useState(0);
  const head = useRef(null);
  useEffect(() => { head.current?.focus({ preventScroll: true }); }, [n]);
  const id = list[n];
  // Another question than last time: the box and the slips change with every answer.
  const [turn] = useState(() => Object.fromEntries(list.map((x) => { const s = progress.get().skills[x]; return [x, s.box + s.slips]; })));
  if (!id) {
    return (
      <div className="checkup" data-testid="checkup-done">
        <h2 ref={head} tabIndex={-1}>{list.length ? 'That is all for today.' : 'Nothing to repeat today.'}</h2>
        <p>{list.length ? `${right} of ${list.length} stayed with you. ${right < list.length ? 'The others come back tomorrow, one short question each.' : 'They come back later, and then less and less often.'}` : 'What you learn today comes back tomorrow, as one short question. That is how it stays.'}</p>
        <div className="actions"><a className="btn" href="#/code">Go on with the course</a><a href="#/home">Home</a></div>
        <Skills />
      </div>
    );
  }
  const m = missionFor(id);
  return (
    <div className="checkup">
      <p className="note">Daily check · {n + 1} of {list.length}</p>
      <h2 ref={head} tabIndex={-1}>{CONCEPTS[id].name}</h2>
      <Ask key={id} ask={askOf(id, turn[id])} onAnswer={(ok) => { if (ok) setRight(right + 1); progress.updateSkill(id, (s) => answered(s, ok, dayNumber())); }}>
        {(ok) => (
          <>
            {!ok && <Md text={CONCEPTS[id].say} />}
            <div className="actions"><button className="btn" onClick={() => setN(n + 1)}>{n + 1 < list.length ? 'Next' : 'Finish'}</button>{!ok && <a href={`#/code/${m.id}`}>Repeat the mission “{m.title}”</a>}</div>
          </>
        )}
      </Ask>
    </div>
  );
}
