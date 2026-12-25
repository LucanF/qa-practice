// The one-minute repair. The learner's own code stays where it is.
import { useState } from 'react';
import { progress, useProgress } from '../../lib/progress.js';
import Md from '../ui/Md.jsx';
import Ask from '../code/ui/Ask.jsx';
import { CONCEPTS } from './concepts.js';
import { answered, askOf, dayNumber, underneath } from './healer.js';

export default function QuickFix({ concept, onDone }) {
  const p = useProgress();
  const [path, setPath] = useState([concept]);
  const [n, setN] = useState(0);
  const id = path.at(-1);
  const below = path.length < 3 ? underneath(id, p.skills) : null;
  const answer = (right) => progress.updateSkill(id, (s) => answered(s, right, dayNumber()));
  return (
    <div className="ws-fix" data-testid="quick-fix">
      <h3><span aria-hidden="true">🩹</span> {CONCEPTS[id].name}</h3>
      <Md text={CONCEPTS[id].say} />
      <Ask key={`${id}-${n}`} ask={askOf(id, n)} onAnswer={answer}>
        {(right) => (
          <div className="actions">
            {right && path.length > 1 && <button className="btn small" onClick={() => { setPath(path.slice(0, -1)); setN(n + 1); }}>Good. Now back to “{CONCEPTS[path.at(-2)].name}”</button>}
            {right && path.length === 1 && <button className="btn small" onClick={onDone}>Fixed. Back to my code</button>}
            {!right && <button className="btn small" onClick={() => setN(n + 1)}>Try another one</button>}
            {!right && below && <button className="btn ghost small" onClick={() => { setPath([...path, below]); setN(0); }}>First look at “{CONCEPTS[below].name}”</button>}
          </div>
        )}
      </Ask>
      <p><button className="linklike" onClick={onDone}>Back to my code</button></p>
    </div>
  );
}
