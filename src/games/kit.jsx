// What all games share: stars, the map of levels, drafts, and the help below the task.
import { useState } from 'react';
import Md from '../course/ui/Md.jsx';
import { progress, useProgress } from '../lib/progress.js';

export const starsOf = (p, id) => (p.labs?.[id] ? p.stats?.[id]?.stars || 1 : 0);
const draftKey = (id) => `qa-practice-draft:${id}`;
export const readDraft = (id) => { try { return localStorage.getItem(draftKey(id)); } catch { return null; } };
export const saveDraft = (id, code) => { try { localStorage.setItem(draftKey(id), code); } catch { /* storage full */ } };
export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const small = () => window.matchMedia('(max-width: 899px)').matches;

export const Stars = ({ n }) => <span className="night-stars" role="img" aria-label={`${n} of 3 stars`}>{[1, 2, 3].map((i) => <i key={i} className={i <= n ? 'on' : undefined} aria-hidden="true">★</i>)}</span>;

export function GameMap({ game, levels, note, children }) {
  const p = useProgress();
  const next = levels.find((l) => !p.labs?.[l.id]) || levels[0];
  return (
    <>
      <h2>{game.icon} {game.name}</h2>
      <p className="night-intro">{children}</p>
      <p><a className="btn big-btn" href={`${game.href}/${next.id}`}>{p.labs?.[levels[0].id] ? `Play: ${next.title}` : 'Play'}</a></p>
      <ol className="night-map">
        {levels.map((l, i) => (
          <li key={l.id}><a href={`${game.href}/${l.id}`} className={l === next ? 'next' : undefined}>
            <b aria-hidden="true">{i + 1}</b><span><strong>{l.title}</strong><small>{l.idea}</small></span><Stars n={starsOf(p, l.id)} />
          </a></li>
        ))}
      </ol>
      <p className="note">Every level is open. Stars: {note}</p>
    </>
  );
}

/** Hints first, then the solution, then the lesson. helped is called when somebody asks for a hint. */
export function Help({ level, fails, learn, helped }) {
  const [hints, setHints] = useState(0);
  const [open, setOpen] = useState(false);
  return (
    <>
      {hints > 0 && <ol className="hints">{level.hints.slice(0, hints).map((h) => <li key={h}><Md text={h} /></li>)}</ol>}
      {open && <pre className="snippet"><code>{level.solution}</code></pre>}
      <div className="help">
        {hints < level.hints.length && <button className="btn ghost small" onClick={() => { setHints(hints + 1); helped?.(); progress.count(level.id, 'hints'); }}>{hints ? 'Another hint' : 'Give me a hint'}</button>}
        {hints >= level.hints.length && fails > 1 && <button className="btn ghost small" aria-expanded={open} onClick={() => { if (!open) progress.count(level.id, 'solutions'); setOpen(!open); }}>{open ? 'Hide the solution' : 'Show a solution'}</button>}
        {fails > 1 && <a href={learn}>Learn “{level.idea}” in 5 minutes</a>}
      </div>
    </>
  );
}
