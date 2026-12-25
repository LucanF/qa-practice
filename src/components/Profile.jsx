import { useState } from 'react';
import { QUESTIONS, CARDS, API_CASES } from '../lib/content.js';
import { progress, useProgress } from '../lib/progress.js';
import { syncAvailable } from '../lib/sync.js';
import { ACTIVITIES } from '../lib/activities.js';
import Stats from './Stats.jsx';
import { Skills } from '../course/healer/Checkup.jsx';
import { moduleSummary } from '../course/code/learn.js';

const RANKS = ['Bug Spotter', 'Junior Tester', 'Tester', 'Senior Tester', 'Test Lead', 'QA Architect', 'Quality Legend'];
const SYNC = { waiting: 'Not synced yet: please read the question about your data', syncing: 'Syncing…', synced: 'Progress synced to your account', error: 'Sync failed, will retry on the next change' };

// XP is derived from saved progress, so it is never stored separately and can't drift.
export function computeXp(p) {
  const correct = QUESTIONS.filter((q) => p.seen[q.id] && p.wrong[q.id] !== 1).length;
  const known = CARDS.filter((c) => p.cards[c.id] === 'good').length;
  const predicted = API_CASES.filter((c) => p.predict[c.id] === 1).length;
  const labs = ACTIVITIES.flatMap((a) => a.items).filter((t) => p.labs?.[t.id]).length;
  return correct * 10 + known * 15 + predicted * 5 + labs * 25;
}
// Level n starts at 50 * (n-1)^2 XP: quick early levels, slower later.
export function levelFor(xp) {
  const level = Math.floor(Math.sqrt(xp / 50)) + 1;
  const start = 50 * (level - 1) ** 2;
  const next = 50 * level ** 2;
  return { level, rank: RANKS[Math.min(RANKS.length - 1, Math.floor((level - 1) / 2))], into: xp - start, span: next - start };
}

function milestones(p) {
  const answered = QUESTIONS.filter((q) => p.seen[q.id]).length;
  const correct = QUESTIONS.filter((q) => p.seen[q.id] && p.wrong[q.id] !== 1).length;
  const known = CARDS.filter((c) => p.cards[c.id] === 'good').length;
  const labs = Object.fromEntries(ACTIVITIES.map((a) => [a.name, a.items.every((t) => p.labs?.[t.id])]));
  return [
    { icon: '🐣', name: 'First steps', desc: 'Answer your first question', got: answered >= 1 },
    { icon: '📚', name: 'Bookworm', desc: 'Answer 50 questions', got: answered >= 50 },
    { icon: '🎯', name: 'Sharpshooter', desc: '100 correct answers', got: correct >= 100 },
    { icon: '🏆', name: 'Completionist', desc: 'Answer every question', got: answered === QUESTIONS.length },
    { icon: '🎤', name: 'Interview ready', desc: 'Know 20 interview answers', got: known >= 20 },
    ...ACTIVITIES.map((a) => ({ icon: a.icon || '🧪', name: `${a.name} done`, desc: `Finish everything in ${a.name}`, got: labs[a.name] })),
  ];
}

function download(data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'qa-practice-progress.json' });
  a.click();
  URL.revokeObjectURL(url);
}

export default function Profile({ account }) {
  const p = useProgress();
  const { user, status, askSignIn, signOut, forget } = account;
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmForget, setConfirmForget] = useState('');
  const modules = moduleSummary(p).filter((m) => m.done || m.runs);
  const xp = computeXp(p);
  const lvl = levelFor(xp);
  const badges = milestones(p);
  const name = user?.displayName || 'Guest tester';

  return (
    <>
      <div className="card profile">
        <div className="avatar" aria-hidden="true">
          {user?.photoURL ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" /> : name[0]}
        </div>
        <div className="who">
          <h2 style={{ margin: 0 }}>{name}</h2>
          <p className="note" style={{ margin: '2px 0 10px' }}>
            {user ? `${user.email || ''}${SYNC[status] ? ` · ${SYNC[status]}` : ''}` : 'Your progress is saved in this browser only.'}
          </p>
          <div className="meta" style={{ marginBottom: 6 }}>
            <span className="tag">Level {lvl.level}</span>
            <b>{lvl.rank}</b>
            <span>{xp} XP</span>
          </div>
          <div className="prog" style={{ marginBottom: 4 }} aria-label={`${lvl.into} of ${lvl.span} XP to level ${lvl.level + 1}`}>
            <i style={{ width: `${(lvl.into / lvl.span) * 100}%` }} />
          </div>
          <p className="note" style={{ margin: 0 }}>{lvl.span - lvl.into} XP to level {lvl.level + 1}</p>
        </div>
        <div className="acts">
          {syncAvailable && status !== 'loading' && (user ? (
            <button className="btn ghost small" onClick={signOut}>Sign out</button>
          ) : (
            <button className="btn small" onClick={askSignIn}>Sign in with Google to sync</button>
          ))}
        </div>
      </div>

      {modules.length > 0 && (
        <>
          <h3 style={{ margin: '22px 0 10px' }}>Programming from zero</h3>
          <div className="table-wrap"><table className="modules">
            <thead><tr><th>Module</th><th>Done</th><th>Runs</th><th>Hints</th><th>Solutions opened</th></tr></thead>
            <tbody>{modules.map((m) => <tr key={m.module}><td>{m.module}. {m.name}</td><td>{m.done} of {m.of}</td><td>{m.runs}</td><td>{m.hints}</td><td>{m.solutions}</td></tr>)}</tbody>
          </table></div>
          <Skills />
        </>
      )}

      <h3 style={{ margin: '22px 0 10px' }}>Badges</h3>
      <div className="badges">
        {badges.map((b) => (
          <div key={b.name} className={'badge' + (b.got ? ' got' : '')} title={b.desc}>
            <span aria-hidden="true">{b.icon}</span>
            <b>{b.name}</b>
            <small>{b.got ? 'Earned' : b.desc}</small>
          </div>
        ))}
      </div>
      <p className="note">XP: 10 per correct answer, 15 per interview answer you know, 5 per API prediction, 25 per lab task or game won.</p>

      <div style={{ marginTop: 30 }}>
        <Stats />
      </div>

      <h3 style={{ margin: '30px 0 8px' }}>Your data</h3>
      <div className="meta">
        <button className="btn ghost small" onClick={() => download(progress.get())}>Download my progress</button>
        {!confirmReset ? (
          <button className="btn ghost small" onClick={() => setConfirmReset(true)}>Reset progress…</button>
        ) : (
          <>
            <span>This clears all answers, ratings, labs and badges{user ? ' (on every synced device)' : ''}.</span>
            <button className="btn small danger" onClick={() => { progress.reset(); setConfirmReset(false); }}>Yes, reset everything</button>
            <button className="btn ghost small" onClick={() => setConfirmReset(false)}>Cancel</button>
          </>
        )}
      </div>
      {user && (
        <div className="meta">
          {confirmForget ? (
            <>
              <span>This deletes your saved progress and your account on our side. Google may ask you to sign in once more. The progress in this browser stays.</span>
              <button className="btn small danger" disabled={confirmForget === 'busy'} onClick={async () => { setConfirmForget('busy'); try { await forget(); setConfirmForget(''); } catch (e) { console.error(e); setConfirmForget('failed'); } }}>Yes, delete it all</button>
              <button className="btn ghost small" onClick={() => setConfirmForget('')}>Cancel</button>
              {confirmForget === 'failed' && <span role="alert">That did not work. Check your connection and try again.</span>}
            </>
          ) : <button className="btn ghost small" onClick={() => setConfirmForget('ask')}>Delete my account and saved data…</button>}
        </div>
      )}
      <p className="note"><a href="#/privacy">Privacy and cookies</a> · <a href="#/terms">Terms of use</a></p>
    </>
  );
}
