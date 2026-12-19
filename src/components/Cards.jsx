import { useState } from 'react';
import { CARDS, CARD_CATEGORIES } from '../lib/content.js';
import { progress, useProgress } from '../lib/progress.js';
import { shuffle } from '../lib/util.js';

const WEIGHT = { again: 0, ok: 1, good: 2 };

export default function Cards() {
  const p = useProgress();
  const [topic, setTopic] = useState('all');
  const [deck, setDeck] = useState(null);

  if (!deck) {
    return (
      <>
        <h2>Interview questions</h2>
        <p className="lead">Say your answer out loud (or write it), then reveal the key points. Rate yourself honestly: "Again" cards come first next time.</p>
        <div className="bar">
          <label htmlFor="ct">Topic</label>
          <select id="ct" value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option value="all">All ({CARDS.length})</option>
            {CARD_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c} ({CARDS.filter((x) => x.category === c).length})</option>
            ))}
          </select>
          <button
            className="btn"
            onClick={() => {
              const list = CARDS.filter((x) => topic === 'all' || x.category === topic);
              const w = (c) => WEIGHT[p.cards[c.id]] ?? 1;
              setDeck({ list: shuffle(list).sort((a, b) => w(a) - w(b)), i: 0, open: false });
            }}
          >
            Start
          </button>
        </div>
      </>
    );
  }

  if (deck.i >= deck.list.length) {
    const good = deck.list.filter((x) => p.cards[x.id] === 'good').length;
    return (
      <>
        <div className="score">
          <div className="big">{good}/{deck.list.length}</div>
          <div><h2 style={{ fontSize: 24, margin: 0 }}>answers you rated "Know it"</h2></div>
        </div>
        <div className="nav2">
          <button className="btn" onClick={() => setDeck(null)}>Go again</button>
          <a className="btn ghost" href="#/home">Home</a>
        </div>
      </>
    );
  }

  const card = deck.list[deck.i];
  const rate = (r) => {
    progress.rateCard(card.id, r);
    setDeck({ ...deck, i: deck.i + 1, open: false });
  };

  return (
    <>
      <div className="meta">
        <span>Card {deck.i + 1} of {deck.list.length}</span>
        <span className="tag">{card.category}</span>
      </div>
      <div className="prog"><i style={{ width: `${(deck.i / deck.list.length) * 100}%` }} /></div>
      <div className="card">
        <p className="q" style={{ margin: 0 }}>{card.question}</p>
        {deck.open ? (
          <>
            <div className="ans">
              <strong style={{ color: 'var(--co2)' }}>Key points to cover</strong>
              <ul>{card.keyPoints.map((k) => <li key={k}>{k}</li>)}</ul>
            </div>
            <div className="rate">
              <button className="btn ghost" onClick={() => rate('again')}>Again</button>
              <button className="btn ghost" onClick={() => rate('ok')}>Partly</button>
              <button className="btn" onClick={() => rate('good')}>Know it</button>
            </div>
          </>
        ) : (
          <div className="nav2">
            <button className="btn" onClick={() => setDeck({ ...deck, open: true })}>Show key points</button>
            <button className="btn ghost" onClick={() => setDeck({ ...deck, i: deck.i + 1 })}>Skip</button>
          </div>
        )}
      </div>
    </>
  );
}
