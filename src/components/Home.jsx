import { useMemo, useState } from 'react';
import { QUESTIONS, CARDS, CATEGORIES, API_CASES } from '../lib/content.js';
import { lastDays, useProgress } from '../lib/progress.js';
import { syncAvailable } from '../lib/sync.js';
import { TRACKS, doneIn, missionsOf, nextIn, nextOnRoute, trackById } from '../course/tracks.js';
import { Pick } from '../course/ui/CardsMission.jsx';
import Md from '../course/ui/Md.jsx';
import { dayNumber, dueToday } from '../course/healer/healer.js';
import { GAMES } from '../games/index.js';
import { starsOf } from '../games/kit.jsx';
import { moduleOf } from '../course/code/learn.js';

/** One question from a lesson that is already done: remembering is what makes it stick. */
function WarmUp({ p }) {
  const pool = useMemo(() => missionsOf(trackById('basics')).filter((m) => p.labs?.[m.id]).flatMap((m) => m.cards.filter((c) => c.do.type === 'pick')), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [at, setAt] = useState(() => Math.floor(Math.random() * 1000));
  const [done, setDone] = useState(false);
  if (!pool.length) return null;
  const card = pool[at % pool.length];
  return (
    <details className="warmup">
      <summary>One-minute warm-up</summary>
      <h3>{card.do.q}</h3>
      <Pick key={at} d={card.do} onDone={() => setDone(true)} />
      {done && <div className="exp is-ok"><Md text={card.do.why} /><button className="btn ghost small" onClick={() => { setAt(at + 1); setDone(false); }}>One more</button></div>}
    </details>
  );
}

export default function Home() {
  const p = useProgress();
  const answered = QUESTIONS.filter((q) => p.seen[q.id]).length;
  const toReview = QUESTIONS.filter((q) => p.wrong[q.id] === 1).length;
  const known = CARDS.filter((c) => p.cards[c.id] === 'good').length;
  const predicted = API_CASES.filter((c) => p.predict[c.id] === 1).length;
  const next = nextOnRoute(p);
  const all = TRACKS.flatMap(missionsOf);
  const done = doneIn(all, p);
  const days = lastDays(p);
  const today = days.at(-1).n;
  const due = dueToday(p.skills, dayNumber()).length;
  const codeNext = nextIn(trackById('code'), p);
  const codeDone = doneIn(missionsOf(trackById('code')), p);

  return (
    <>
      <section className="hero" aria-label="Your next step">
        <div>
          <p className="hero-over">{done ? 'Your next mission' : 'Start here'}</p>
          {next ? (
            <>
              <p className="hero-title">{next.mission.title}</p>
              <p className="note"><span aria-hidden="true">{next.track.icon}</span> {next.track.name} · about {next.mission.min} minutes</p>
              <a className="btn big-btn" href={`${next.track.href}/${next.mission.id}`}>{done ? 'Continue' : 'Start'}</a>
            </>
          ) : <p className="hero-title">You finished every mission. 🏆</p>}
        </div>
        <div className="week">
          <p>{today ? `${today} small win${today > 1 ? 's' : ''} today` : 'One small win is enough for today.'}</p>
          <ul aria-label="The last seven days">{days.map((d) => <li key={d.day} className={d.n ? 'on' : undefined}><i aria-hidden="true">{d.n ? '✓' : ''}</i><small>{d.label}</small><span className="visually-hidden">{d.n} wins</span></li>)}</ul>
          <a href="#/map">{done} of {all.length} missions: see the map</a>
        </div>
      </section>
      {due > 0 && <p className="due"><span aria-hidden="true">🩹</span> Daily check: {due} short question{due > 1 ? 's' : ''}, about {due} minute{due > 1 ? 's' : ''}. <a href="#/code/checkup">Start</a></p>}
      {codeNext && !(next && next.track.id === 'code') && (
        <section className="zero" aria-label="Programming from zero">
          <div><h3><span aria-hidden="true">🌱</span> {codeDone ? 'Programming from zero' : 'Never written code?'}</h3>
            <p>{codeDone ? `Module ${moduleOf(codeNext.id) + 1}: ${codeNext.title}` : 'Learn to program from zero, in Java. Code on the right, one short step on the left, and a real terminal below.'}</p></div>
          <a className="btn" href={`#/code/${codeNext.id}`}>{codeDone ? 'Continue' : 'Write your first program'}</a>
        </section>
      )}
      <h3 className="section-title">Games that teach you to code</h3>
      <div className="tracks">
        {GAMES.map((g) => {
          const stars = g.levels.reduce((n, l) => n + starsOf(p, l.id), 0);
          const most = g.levels.length * 3;
          return (
            <a key={g.id} className="track-card" href={g.href}>
              <span className="ico" aria-hidden="true">{g.icon}</span>
              <b>{g.name}</b>
              <small>{stars ? `${stars} of ${most} stars` : g.say}</small>
              <span className="t" aria-hidden="true"><i style={{ transform: `scaleX(${stars / most})` }} /></span>
            </a>
          );
        })}
      </div>
      <WarmUp p={p} />

      <h3 className="section-title">Or choose your own way</h3>
      <div className="tracks">
        {TRACKS.map((t) => {
          const list = missionsOf(t);
          const d = doneIn(list, p);
          return (
            <a key={t.id} className="track-card" href={t.href}>
              <span className="ico" aria-hidden="true">{t.icon}</span>
              <b>{t.name}</b>
              <small>{d ? `${d} of ${list.length}` : `${list.length} missions`}</small>
              <span className="t" aria-hidden="true"><i style={{ transform: `scaleX(${d / list.length})` }} /></span>
            </a>
          );
        })}
      </div>

      <h3 className="section-title">Practice and labs</h3>
      <div className="grid home-grid compact">
        <div className="card">
          <h3>Timed exam</h3>
          <p>Multiple choice against the clock. You pick the topics.</p>
          <a className="btn ghost" href="#/exam">Start an exam</a>
        </div>
        <div className="card">
          <h3>Study by topic</h3>
          <p>One question at a time, with the reason right after it.</p>
          <a className="btn ghost" href="#/study">Start studying</a>
        </div>
        <div className="card">
          <h3>Interview questions</h3>
          <p>Say your answer out loud, then compare.</p>
          <a className="btn ghost" href="#/interview">Practise answers</a>
        </div>
        <div className="card">
          <h3>API Testing Lab</h3>
          <p>A sandbox REST API with {API_CASES.length} tests to run and predict.</p>
          <a className="btn ghost" href="#/api-lab">Open the lab</a>
        </div>
        {toReview > 0 && (
          <div className="card">
            <h3>Review mistakes</h3>
            <p>{toReview} question{toReview > 1 ? 's' : ''} from last time, waiting for a second try.</p>
            <a className="btn ghost" href="#/mistakes">Review mistakes</a>
          </div>
        )}
      </div>

      <details className="numbers">
        <summary>All the numbers</summary>
        <div className="stats">
          <div className="stat"><b>{QUESTIONS.length}</b><span>questions in {CATEGORIES.length} topics</span></div>
          <div className="stat"><b>{answered}</b><span>answered so far</span></div>
          <div className="stat"><b>{toReview}</b><span>to review (last answer wrong)</span></div>
          <div className="stat"><b>{known}/{CARDS.length}</b><span>interview answers you know</span></div>
          <div className="stat"><b>{predicted}/{API_CASES.length}</b><span>API responses predicted</span></div>
        </div>
        <div className="rows">
          {CATEGORIES.map((c) => {
            const list = QUESTIONS.filter((q) => q.category === c.name);
            const ok = list.filter((q) => p.seen[q.id] && p.wrong[q.id] !== 1).length;
            return (
              <div className="row" key={c.name} title={c.description}>
                <span>{c.name}</span>
                <span className="t"><i style={{ width: `${(ok / list.length) * 100}%` }} /></span>
                <span>{ok}/{list.length}</span>
              </div>
            );
          })}
        </div>
        <p className="note">Bars count questions whose last answer was correct.</p>
      </details>
      <p className="note">Free and open source, no account needed. Your progress is saved in this browser{syncAvailable ? ', or across devices if you sign in.' : '.'}</p>
    </>
  );
}
