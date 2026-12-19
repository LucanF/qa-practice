import { useEffect, useMemo, useRef, useState } from 'react';
import { TrackSwitcher, useTrack, useLevel, inScope, groupBy } from '../lib/track.jsx';
import { QUESTIONS, CATEGORIES } from '../lib/content.js';
import { progress, useProgress } from '../lib/progress.js';
import { shuffle, LETTERS } from '../lib/util.js';
import { react, LINES } from '../lib/mascot.js';

const prepare = (q) => ({ q, order: shuffle(q.options.map((_, i) => i)), pick: null });
// The session in progress is saved per page, so leaving Exam or Study and coming back resumes it.
const sessionKey = (key) => `qa-practice-session-v1-${key}`;
function loadSession(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(sessionKey(key)));
    if (!saved) return null;
    const byId = new Map(QUESTIONS.map((q) => [q.id, q]));
    const items = saved.items.filter((it) => byId.has(it.id)).map(({ id, order, pick }) => ({ q: byId.get(id), order, pick }));
    return items.length ? { ...saved, items, i: Math.min(saved.i, items.length - 1) } : null;
  } catch {
    return null;
  }
}
function saveSession(key, s) {
  try {
    if (!s || s.done) localStorage.removeItem(sessionKey(key));
    else localStorage.setItem(sessionKey(key), JSON.stringify({ ...s, items: s.items.map(({ q, order, pick }) => ({ id: q.id, order, pick })) }));
  } catch {
    /* storage full or disabled: the session just won't survive leaving the page */
  }
}
const isCorrect = (it) => it.pick !== null && it.order[it.pick] === it.q.answer;

function Setup({ mode, onStart }) {
  const p = useProgress();
  const track = useTrack();
  const level = useLevel();
  const [topic, setTopic] = useState('all');
  const [count, setCount] = useState(20);
  const [only, setOnly] = useState('all');
  const cats = CATEGORIES.filter((c) => inScope(c, track, level));
  const all = QUESTIONS.filter((q) => inScope(q, track, level));
  useEffect(() => {
    if (topic !== 'all' && !cats.some((c) => c.name === topic)) setTopic('all');
  }, [track, level]); // eslint-disable-line react-hooks/exhaustive-deps
  const [instant, setInstant] = useState(true);
  const [seconds, setSeconds] = useState(60);
  const pool = (t) => all.filter((q) => t === 'all' || q.category === t);
  const matches = (v) => (q) => (v === 'new' ? !p.seen[q.id] : v === 'wrong' ? p.wrong[q.id] === 1 : true);
  const chosen = pool(topic).filter(matches(only));
  const ONLY = [
    ['all', 'All questions'],
    ['new', 'Not answered yet'],
    ['wrong', 'Wrong last time'],
  ];

  const start = () => {
    let list = shuffle(chosen);
    if (mode === 'exam') list = list.slice(0, count);
    onStart({ items: list.map(prepare), instant: mode === 'study' || instant, end: mode === 'exam' && seconds ? Date.now() + seconds * 1000 * list.length : 0 });
  };

  return (
    <>
      <h2>{mode === 'exam' ? 'Timed exam' : 'Study by topic'}</h2>
      <p className="lead">
        {mode === 'exam'
          ? 'One correct answer per question. Answers are shuffled every time, so you learn the content, not the letter.'
          : 'See the explanation right after each answer. Use the keyboard: 1–4 or A–D to answer, Enter for next.'}
      </p>
      <TrackSwitcher />
      <div className="bar">
        <label htmlFor="topic">Topic</label>
        <select id="topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="all">All topics ({all.length})</option>
          {groupBy(cats).map(([g, list]) => (
            <optgroup key={g} label={g}>
              {list.map((c) => (
                <option key={c.name} value={c.name}>{c.name} ({c.count})</option>
              ))}
            </optgroup>
          ))}
        </select>
        <label htmlFor="only">Include</label>
        <select id="only" value={only} onChange={(e) => setOnly(e.target.value)}>
          {ONLY.map(([v, label]) => (
            <option key={v} value={v}>{label} ({pool(topic).filter(matches(v)).length})</option>
          ))}
        </select>
        {mode === 'exam' && (
          <>
            <label htmlFor="count">Questions</label>
            <select id="count" value={count} onChange={(e) => setCount(+e.target.value)}>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={40}>40 (CTFL length)</option>
              <option value={999}>All</option>
            </select>
            <label htmlFor="fb">Feedback</label>
            <select id="fb" value={instant ? '1' : '0'} onChange={(e) => setInstant(e.target.value === '1')}>
              <option value="1">After each answer</option>
              <option value="0">Only at the end</option>
            </select>
            <label htmlFor="time">Time</label>
            <select id="time" value={seconds} onChange={(e) => setSeconds(+e.target.value)}>
              <option value={60}>1 min / question</option>
              <option value={90}>1.5 min / question</option>
              <option value={0}>No timer</option>
            </select>
          </>
        )}
        <button className="btn" onClick={start} disabled={!chosen.length}>Start</button>
      </div>
      {!chosen.length && <p className="note">No questions match these filters. Try another topic or include all questions.</p>}
      {mode === 'study' && (
        <div className="rows">
          {cats.map((c) => {
            const list = pool(c.name);
            const done = list.filter((q) => p.seen[q.id] && p.wrong[q.id] !== 1).length;
            return (
              <div className="row" key={c.name}>
                <span>{c.name}</span>
                <span className="t"><i style={{ width: `${(done / list.length) * 100}%` }} /></span>
                <span>{done}/{list.length}</span>
              </div>
            );
          })}
        </div>
      )}
      {mode === 'exam' && (
        <p className="note">The ISTQB Foundation exam has 40 questions in 60 minutes and a 65% pass mark. These are original practice questions, not real exam questions.</p>
      )}
    </>
  );
}

function Results({ session, onRestart, onRetry }) {
  const items = session.items;
  const ok = items.filter(isCorrect).length;
  const pct = items.length ? Math.round((ok / items.length) * 100) : 0;
  const byTopic = {};
  for (const it of items) {
    const b = (byTopic[it.q.category] ||= { t: 0, o: 0 });
    b.t++;
    if (isCorrect(it)) b.o++;
  }
  const missed = items.filter((it) => !isCorrect(it));
  const scoreRef = useRef(null);
  useEffect(() => {
    react(pct >= 65 ? 'cheer' : 'sad', scoreRef.current, pct >= 65 ? undefined : LINES.low[Math.floor(Math.random() * LINES.low.length)]);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <div className="score" ref={scoreRef}>
        <div className="big">{pct}%</div>
        <div>
          <h2 style={{ fontSize: 24, margin: 0 }}>{ok} of {items.length} correct</h2>
          <p style={{ margin: '4px 0 0', color: 'var(--mute)' }}>
            {pct >= 85 ? 'Strong. Review the misses below.' : pct >= 65 ? 'Passing level. Focus on the weakest topics below.' : 'Keep going: study the weakest topics, then try again.'}
          </p>
        </div>
      </div>
      <h3 style={{ marginBottom: 8 }}>By topic, weakest first</h3>
      <div className="rows">
        {Object.entries(byTopic)
          .sort((a, b) => a[1].o / a[1].t - b[1].o / b[1].t)
          .map(([c, b]) => (
            <div className="row" key={c}>
              <span>{c}</span>
              <span className="t"><i style={{ width: `${(b.o / b.t) * 100}%` }} /></span>
              <span>{b.o}/{b.t}</span>
            </div>
          ))}
      </div>
      <div className="nav2">
        <button className="btn" onClick={onRestart}>New session</button>
        {missed.length > 0 && <button className="btn ghost" onClick={() => onRetry(missed.map((m) => m.q))}>Retry the {missed.length} I missed</button>}
        <a className="btn ghost" href="#/home">Home</a>
      </div>
      <h3 style={{ margin: '26px 0 10px' }}>{missed.length ? 'Questions to review' : 'Nothing to review, all correct'}</h3>
      <div className="review">
        {missed.map(({ q, pick, order }) => (
          <div className="rv" key={q.id}>
            <span className="tag">{q.category}</span>
            <p><b>{q.question}</b></p>
            <p style={{ color: 'var(--bad)' }}>Your answer: {pick === null ? '(none)' : q.options[order[pick]]}</p>
            <p style={{ color: 'var(--ok)' }}>Correct: {q.options[q.answer]}</p>
            <p>{q.explanation}</p>
          </div>
        ))}
      </div>
    </>
  );
}

function Timer({ end, onTimeout }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = Math.max(0, Math.round((end - now) / 1000));
  useEffect(() => {
    if (left <= 0) onTimeout();
  }, [left, onTimeout]);
  return <span className="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>;
}

export default function Quiz({ mode, mistakesOnly = false }) {
  const p = useProgress();
  const initial = useMemo(() => {
    if (!mistakesOnly) return null;
    const list = QUESTIONS.filter((q) => p.wrong[q.id] === 1);
    return list.length ? { items: shuffle(list).map(prepare), instant: true, end: 0, i: 0, done: false } : null;
    // Only computed once when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const key = mistakesOnly ? 'mistakes' : mode;
  const [s, setS] = useState(() => loadSession(key) || initial);
  useEffect(() => saveSession(key, s), [key, s]);
  const exam = mode === 'exam';

  const finish = () => {
    if (!s || s.done) return;
    if (!exam) {
      const items = s.items.filter((it) => it.pick !== null);
      setS(items.length ? { ...s, items, done: true } : null);
      return;
    }
    if (!s.instant) s.items.forEach((it) => it.pick !== null && progress.recordAnswer(it.q.id, isCorrect(it)));
    s.items.filter((it) => it.pick === null).forEach((it) => progress.recordAnswer(it.q.id, false));
    setS({ ...s, done: true });
  };

  const choose = (k, el) => {
    if (!s || s.done) return;
    const it = s.items[s.i];
    const deferred = exam && !s.instant;
    if (!deferred && it.pick !== null) return;
    const target = el || document.querySelectorAll('.opt')[k];
    if (!deferred) {
      const right = it.order[k] === it.q.answer;
      progress.recordAnswer(it.q.id, right);
      react(right ? 'happy' : 'sad', target);
    } else react('think', target, '');
    setS({ ...s, items: s.items.map((x, j) => (j === s.i ? { ...x, pick: k } : x)) });
  };

  const next = () => setS({ ...s, i: Math.min(s.i + 1, s.items.length - 1) });
  // In an exam, reaching the last question only finishes once every question has an answer;
  // otherwise it jumps to the first unanswered one. Use "Finish exam" to hand in early.
  const firstOpen = (state) => state.items.findIndex((x, j) => x.pick === null && j !== state.i);
  const advance = () => {
    if (s.i < s.items.length - 1) return next();
    const open = exam ? firstOpen(s) : -1;
    if (open >= 0) setS({ ...s, i: open });
    else finish();
  };

  useEffect(() => {
    if (!s || s.done) return undefined;
    const onKey = (e) => {
      if (['SELECT', 'INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      const k = 'abcdef123456'.indexOf(e.key.toLowerCase());
      const n = s.items[s.i].q.options.length;
      if (k >= 0 && k % 6 < n) choose(k % 6);
      else if (e.key === 'Enter' || e.key === 'ArrowRight') {
        const it = s.items[s.i];
        const shown = it.pick !== null;
        if (!exam && !shown) return;
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!s) {
    if (mistakesOnly) {
      return (
        <>
          <h2>Review mistakes</h2>
          <p className="lead">No mistakes to review. Nice work.</p>
          <a className="btn" href="#/study">Study a topic</a>
        </>
      );
    }
    return <Setup mode={mode} onStart={(cfg) => setS({ ...cfg, i: 0, done: false })} />;
  }

  if (s.done) {
    return (
      <Results
        session={s}
        onRestart={() => setS(null)}
        onRetry={(qs) => setS({ items: shuffle(qs).map(prepare), instant: true, end: 0, i: 0, done: false })}
      />
    );
  }

  const it = s.items[s.i];
  const { q } = it;
  const n = s.items.length;
  const show = it.pick !== null && s.instant;
  const answered = s.items.filter((x) => x.pick !== null).length;
  const last = s.i === n - 1;
  const openLeft = exam ? s.items.filter((x, j) => x.pick === null && j !== s.i).length : 0;

  return (
    <>
      <div className="meta">
        <span>Question {s.i + 1} of {n}</span>
        <span className="tag">{q.category}</span>
        {s.end > 0 && <span style={{ marginLeft: 'auto' }}>Time left <Timer end={s.end} onTimeout={finish} /></span>}
      </div>
      <div className="prog"><i style={{ width: `${(answered / n) * 100}%` }} /></div>
      <p className="q">{q.question}</p>
      <div className="opts" role="group" aria-label="Answers">
        {it.order.map((oi, k) => {
          let cls = '';
          if (show) {
            if (oi === q.answer) cls = 'ok';
            else if (k === it.pick) cls = 'bad';
          } else if (k === it.pick) cls = 'sel';
          return (
            <button key={k} className={`opt ${cls}`} disabled={show} onClick={(e) => choose(k, e.currentTarget)} aria-pressed={k === it.pick}>
              <b>{LETTERS[k]}</b>
              <span>{q.options[oi]}</span>
            </button>
          );
        })}
      </div>
      {show && (
        <div className={`exp ${isCorrect(it) ? 'is-ok' : 'is-bad'}`} role="status">
          <strong>{isCorrect(it) ? 'Correct.' : `Not quite. Answer: ${q.options[q.answer]}.`}</strong> {q.explanation}
        </div>
      )}
      <div className="nav2">
        {exam && <button className="btn ghost" disabled={!s.i} onClick={() => setS({ ...s, i: s.i - 1 })}>Previous</button>}
        <button className="btn ghost" onClick={finish}>{exam ? (n - answered ? `Finish exam (${n - answered} unanswered)` : 'Finish exam') : 'Stop'}</button>
        <button className="btn push" disabled={!exam && !show} onClick={advance}>
          {last ? (exam ? (openLeft ? 'Next unanswered' : 'Finish') : 'See results') : 'Next'}
        </button>
      </div>
      {exam && (
        <div className="dots">
          {s.items.map((x, j) => (
            <button
              key={x.q.id}
              aria-label={`Question ${j + 1}`}
              className={`${x.pick === null ? '' : s.instant ? (isCorrect(x) ? 'ok' : 'bad') : 'a'} ${j === s.i ? 'cur' : ''}`}
              onClick={() => setS({ ...s, i: j })}
            >
              {j + 1}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
