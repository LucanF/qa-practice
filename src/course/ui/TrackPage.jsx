import { useProgress } from '../../lib/progress.js';
import { doneIn, missionsOf, nextIn } from '../tracks.js';
import { checkpointOf } from '../code/learn.js';
import { Skills } from '../healer/Checkup.jsx';
import { dayNumber, dueToday } from '../healer/healer.js';

const mins = (list) => list.reduce((n, m) => n + m.min, 0);

export default function TrackPage({ track, account }) {
  const p = useProgress();
  const all = missionsOf(track);
  const done = doneIn(all, p);
  const next = nextIn(track, p);
  const code = track.id === 'code';
  const due = code ? dueToday(p.skills, dayNumber()).length : 0;
  return (
    <>
      <h2><span aria-hidden="true">{track.icon}</span> {track.name}</h2>
      <p className="lead">{track.tagline}</p>
      <div className="hero small-hero">
        <div><p className="hero-over">{done === all.length ? 'Track complete' : done ? 'Go on with' : 'Start here'}</p><p className="hero-title">{next ? next.title : 'You finished all of it. 🏆'}</p><p className="note">{done} of {all.length} done{next ? ` · this one takes about ${next.min} min` : ''}</p></div>
        {next && <a className="btn" href={`${track.href}/${next.id}`}>{done ? 'Continue' : 'Start'}</a>}
      </div>
      {due > 0 && <p className="due"><span aria-hidden="true">🩹</span> {due} short question{due > 1 ? 's' : ''} about what you learned before. <a href="#/code/checkup">Do the daily check</a></p>}
      {code && <Skills />}
      {code && done > 0 && account.status === 'signed-out' && <p className="note">Your progress is saved in this browser only. <button className="linklike" onClick={account.askSignIn}>Save it with Google</button></p>}
      {track.id === 'java' && <p className="note">Want to try something of your own? <a href="#/java/playground">Open the Java playground</a>.</p>}
      <ol className="chapters">
        {track.chapters.map((c, i) => {
          const d = doneIn(c.missions, p);
          const here = next && c.missions.includes(next);
          return (
            <li key={c.name} className={d === c.missions.length ? 'complete' : here ? 'here' : undefined}>
              <details open={here || undefined}>
                <summary>
                  <span className="num" aria-hidden="true">{d === c.missions.length ? '✓' : i + 1}</span>
                  <span className="name"><b>{c.name}</b> <small>{c.about}</small></span>
                  <span className="count">{d}/{c.missions.length}<small> · {mins(c.missions)} min</small></span>
                </summary>
                <ul>{c.missions.map((m) => <li key={m.id}><a href={`${track.href}/${m.id}`} className={p.labs?.[m.id] ? 'done' : m === next ? 'next' : undefined}><span aria-hidden="true">{p.labs?.[m.id] ? '✓' : m === next ? '▶' : '○'}</span> {m.title} <small>{m.min} min</small></a></li>)}</ul>
                {code && c.missions.some((m) => m.kind === 'guided' && !p.labs?.[m.id]) && <p className="skip-link"><a href={`#/code/${checkpointOf(c).id}/skip`}>I know this already: test me</a></p>}
              </details>
            </li>
          );
        })}
      </ol>
    </>
  );
}
