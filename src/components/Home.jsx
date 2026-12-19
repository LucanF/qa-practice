import { QUESTIONS, CARDS, CATEGORIES, API_CASES } from '../lib/content.js';
import { useProgress } from '../lib/progress.js';
import { syncAvailable } from '../lib/sync.js';

export default function Home() {
  const p = useProgress();
  const answered = QUESTIONS.filter((q) => p.seen[q.id]).length;
  const toReview = QUESTIONS.filter((q) => p.wrong[q.id] === 1).length;
  const known = CARDS.filter((c) => p.cards[c.id] === 'good').length;
  const predicted = API_CASES.filter((c) => p.predict[c.id] === 1).length;

  return (
    <>
      <p className="lead">
        Learn software testing and prepare for interviews and ISTQB-style certification. Everything is free, open source and
        works without an account. Your progress is saved in this browser{syncAvailable ? ', or across devices if you sign in.' : '.'}
      </p>
      <div className="stats">
        <div className="stat"><b>{QUESTIONS.length}</b><span>questions in {CATEGORIES.length} topics</span></div>
        <div className="stat"><b>{answered}</b><span>answered so far</span></div>
        <div className="stat"><b>{toReview}</b><span>to review (last answer wrong)</span></div>
        <div className="stat"><b>{known}/{CARDS.length}</b><span>interview answers you know</span></div>
        <div className="stat"><b>{predicted}/{API_CASES.length}</b><span>API responses predicted</span></div>
      </div>
      <div className="grid home-grid">
        <div className="card">
          <h3>Timed exam</h3>
          <p>A timed multiple-choice test. Pick the topics, the number of questions and whether you see the answers right away or at the end.</p>
          <a className="btn" href="#/exam">Start an exam</a>
        </div>
        <div className="card">
          <h3>Study by topic</h3>
          <p>One question at a time with the explanation right after you answer. Good for learning the "why".</p>
          <a className="btn" href="#/study">Start studying</a>
        </div>
        <div className="card">
          <h3>Interview questions</h3>
          <p>Open questions interviewers ask. Answer out loud, reveal the key points, and rate yourself.</p>
          <a className="btn" href="#/interview">Practise answers</a>
        </div>
        <div className="card">
          <h3>API Testing Lab</h3>
          <p>A sandbox REST API with {API_CASES.length} happy path and negative tests. Run the suite, predict the responses, or send your own requests.</p>
          <a className="btn" href="#/api-lab">Open the lab</a>
        </div>
        {toReview > 0 && (
          <div className="card">
            <h3>Review mistakes</h3>
            <p>{toReview} question{toReview > 1 ? 's' : ''} you got wrong last time. Answer them correctly to clear the list.</p>
            <a className="btn" href="#/mistakes">Review mistakes</a>
          </div>
        )}
      </div>
      <h3 style={{ margin: '28px 0 8px' }}>Topics</h3>
      <div className="rows">
        {CATEGORIES.map((c) => {
          const list = QUESTIONS.filter((q) => q.category === c.name);
          const done = list.filter((q) => p.seen[q.id] && p.wrong[q.id] !== 1).length;
          return (
            <div className="row" key={c.name} title={c.description}>
              <span>{c.name}</span>
              <span className="t"><i style={{ width: `${(done / list.length) * 100}%` }} /></span>
              <span>{done}/{list.length}</span>
            </div>
          );
        })}
      </div>
      <p className="note">Bars count questions whose last answer was correct.</p>
    </>
  );
}
