import { QUESTIONS, CARDS, CATEGORIES, API_CASES, API_GROUPS } from '../lib/content.js';
import { useProgress } from '../lib/progress.js';
import { ACTIVITIES } from '../lib/activities.js';

const pct = (n, d) => (d ? Math.round((n / d) * 100) : 0);

function Bars({ rows, note }) {
  return (
    <>
      <div className="rows">
        {rows.map((r) => (
          <div className="row" key={r.name} title={r.title}>
            <span>{r.name}</span>
            <span className="t"><i style={{ width: `${pct(r.done, r.total)}%` }} /></span>
            <span>{r.done}/{r.total}</span>
          </div>
        ))}
      </div>
      {note && <p className="note">{note}</p>}
    </>
  );
}

export default function Stats() {
  const p = useProgress();
  const answered = QUESTIONS.filter((q) => p.seen[q.id]);
  const correct = answered.filter((q) => p.wrong[q.id] !== 1).length;
  const attempts = answered.reduce((sum, q) => sum + p.seen[q.id], 0);

  const topics = CATEGORIES.map((c) => {
    const list = QUESTIONS.filter((q) => q.category === c.name);
    const seen = list.filter((q) => p.seen[q.id]);
    const right = seen.filter((q) => p.wrong[q.id] !== 1).length;
    return { name: c.name, title: c.description, total: list.length, seen: seen.length, right };
  });
  const weakest = topics
    .filter((t) => t.seen > 0)
    .sort((a, b) => a.right / a.seen - b.right / b.seen)
    .slice(0, 3);

  const rated = CARDS.filter((c) => p.cards[c.id]);
  const ratingCounts = rated.reduce((acc, c) => ({ ...acc, [p.cards[c.id]]: (acc[p.cards[c.id]] || 0) + 1 }), {});

  const apiTried = API_CASES.filter((c) => p.predict[c.id] !== undefined);
  const apiRight = apiTried.filter((c) => p.predict[c.id] === 1).length;

  const labItems = ACTIVITIES.flatMap((a) => a.items);
  const labsDone = labItems.filter((t) => p.labs?.[t.id]).length;

  return (
    <>
      <h2>Your stats</h2>
      <p className="lead">Everything here comes from the progress saved in this browser (or your account, if you sign in).</p>
      <div className="stats">
        <div className="stat"><b>{pct(answered.length, QUESTIONS.length)}%</b><span>of questions answered</span></div>
        <div className="stat"><b>{pct(correct, answered.length)}%</b><span>accuracy (last answer correct)</span></div>
        <div className="stat"><b>{attempts}</b><span>question attempts in total</span></div>
        <div className="stat"><b>{rated.length}/{CARDS.length}</b><span>interview cards rated</span></div>
        <div className="stat"><b>{pct(apiRight, apiTried.length)}%</b><span>API predictions correct</span></div>
        <div className="stat"><b>{labsDone}/{labItems.length}</b><span>lab tasks and game badges</span></div>
      </div>

      <h3>Weakest topics</h3>
      {weakest.length ? (
        <ul>
          {weakest.map((t) => (
            <li key={t.name}>{t.name}: {pct(t.right, t.seen)}% correct ({t.right}/{t.seen} answered)</li>
          ))}
        </ul>
      ) : (
        <p className="note">Answer a few questions and your weakest topics will show up here.</p>
      )}

      <h3 style={{ margin: '28px 0 8px' }}>Accuracy by topic</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Topic</th><th>Answered</th><th>Correct</th><th>Accuracy</th></tr>
          </thead>
          <tbody>
            {topics.map((t) => (
              <tr key={t.name} title={t.title}>
                <td>{t.name}</td>
                <td>{t.seen}/{t.total}</td>
                <td>{t.right}</td>
                <td>{t.seen ? `${pct(t.right, t.seen)}%` : '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 style={{ margin: '28px 0 8px' }}>Interview cards</h3>
      <Bars
        rows={[['good', 'Know it'], ['ok', 'Partly'], ['again', 'Again']].map(([key, name]) => ({ name, done: ratingCounts[key] || 0, total: CARDS.length }))}
        note={rated.length ? 'How you rated each card the last time you saw it.' : 'Rate some interview cards to see this.'}
      />

      <h3 style={{ margin: '28px 0 8px' }}>API Lab by endpoint</h3>
      <Bars
        rows={API_GROUPS.map((g) => {
          const list = API_CASES.filter((c) => c.group === g);
          return { name: g, total: list.length, done: list.filter((c) => p.predict[c.id] === 1).length };
        })}
        note="Bars count responses you predicted correctly."
      />

      {ACTIVITIES.map((a) => (
        <div key={a.name}>
          <h3 style={{ margin: '28px 0 8px' }}><a href={a.href}>{a.name}</a></h3>
          <Bars
            rows={[...new Set(a.items.map((t) => t.group))].map((g) => {
              const list = a.items.filter((t) => t.group === g);
              return { name: g, total: list.length, done: list.filter((t) => p.labs?.[t.id]).length };
            })}
          />
        </div>
      ))}
      <p className="note">Labs and games are counted once you finish each task or win each game.</p>
    </>
  );
}
