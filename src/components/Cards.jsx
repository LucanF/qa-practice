import { useState } from 'react';
import { CARDS, CARD_CATEGORIES } from '../lib/content.js';
import { progress, useProgress } from '../lib/progress.js';
import { shuffle } from '../lib/util.js';
import { react } from '../lib/mascot.js';
import { TrackSwitcher, useTrack, useLevel, inScope, groupBy } from '../lib/track.jsx';

const WEIGHT = { again: 0, ok: 1, good: 2 };

export default function Cards() {
  const p = useProgress();
  const track = useTrack();
  const level = useLevel();
  const [topic, setTopic] = useState('all');
  const [deck, setDeck] = useState(null);
  const cats = CARD_CATEGORIES.filter((c) => inScope(c, track, level));
  const all = CARDS.filter((c) => inScope(c, track, level));
  const chosen = cats.some((c) => c.name === topic) ? topic : 'all';

  if (!deck) {
    return (
      <>
        <h2>Interview questions</h2>
        <p className="lead">Say your answer out loud (or write it), then reveal the key points. Rate yourself honestly: "Again" cards come first next time.</p>
        <TrackSwitcher />
        <div className="bar">
          <label htmlFor="ct">Topic</label>
          <select id="ct" value={chosen} onChange={(e) => setTopic(e.target.value)}>
            <option value="all">All ({all.length})</option>
            {groupBy(cats).map(([g, list]) => (
              <optgroup key={g} label={g}>
                {list.map((c) => (
                  <option key={c.name} value={c.name}>{c.name} ({CARDS.filter((x) => x.category === c.name).length})</option>
                ))}
              </optgroup>
            ))}
          </select>
          <button
            className="btn"
            onClick={() => {
              const list = all.filter((x) => chosen === 'all' || x.category === chosen);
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
    if (r === 'good') react('happy', null, 'You know this one!');
    else if (r === 'again') react('sad', null, 'It will come back soon.');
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
