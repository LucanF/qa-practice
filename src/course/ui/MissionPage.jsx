import { useEffect, useRef, useState } from 'react';
import { progress, useProgress } from '../../lib/progress.js';
import { react } from '../../lib/mascot.js';
import { doneIn, missionsOf, nextIn } from '../tracks.js';
import CodeMission from './CodeMission.jsx';
import CardsMission from './CardsMission.jsx';
import CtfMission from './CtfMission.jsx';
import { DecisionMission, MessageMission, ReportMission } from './WorkMissions.jsx';
import Md from './Md.jsx';
import { toggleFocus, useFocus } from './focus.js';

const PLAYERS = { cards: CardsMission, ctf: CtfMission, report: ReportMission, message: MessageMission, decision: DecisionMission };
const CHEERS = ['Nice work!', 'That one is yours.', 'Clean.', 'Solved!', 'You did that.'];

function Win({ mission, track, chapter }) {
  const p = useProgress();
  const next = nextIn(track, p, mission.id);
  const link = useRef(null);
  const left = chapter.missions.length - doneIn(chapter.missions, p);
  const n = missionsOf(track).indexOf(mission);
  useEffect(() => { link.current?.focus({ preventScroll: true }); link.current?.scrollIntoView({ block: 'nearest' }); }, []);
  return (
    <div className="win-card" data-testid="win">
      <p className="stamp">Pass ✓</p>
      <h3>{CHEERS[n % CHEERS.length]}</h3>
      {mission.why && <><h4>Why it matters at work</h4><Md text={mission.why} /></>}
      {mission.kind === 'ctf' && <dl><dt>The bug</dt><dd>{mission.bug}</dd><dt>Severity</dt><dd>{mission.severity}</dd><dt>The fix</dt><dd>{mission.fix}</dd></dl>}
      <p className="note">{left ? `${left} more in "${chapter.name}".` : `Chapter "${chapter.name}" is complete. 🎉 A good moment for a break.`}</p>
      <div className="actions">
        {next ? <a ref={link} className="btn" href={`${track.href}/${next.id}`}>Next: {next.title}</a> : <a ref={link} className="btn" href={track.href}>Track complete: see the map</a>}
        <a href="#/home">Stop here, it is saved</a>
      </div>
    </div>
  );
}

export default function MissionPage({ track, chapter, mission }) {
  const p = useProgress();
  const focus = useFocus();
  const [wasDone] = useState(() => Boolean(p.labs?.[mission.id]));
  const [won, setWon] = useState(false);
  const Player = PLAYERS[mission.kind] || CodeMission;
  const win = (el) => { progress.completeLab(mission.id); setWon(true); react('cheer', el); };
  return (
    <article className="mission-page">
      <div className="crumbs">
        <a href={track.href}><span aria-hidden="true">{track.icon}</span> {track.name}</a>
        <span className="chapter-dots" aria-label={`${doneIn(chapter.missions, p)} of ${chapter.missions.length} done in ${chapter.name}`}>
          {chapter.missions.map((m) => <a key={m.id} href={`${track.href}/${m.id}`} title={m.title} aria-label={m.title} aria-current={m.id === mission.id ? 'step' : undefined} className={p.labs?.[m.id] ? 'done' : undefined} />)}
        </span>
        <span className="note">{chapter.name}</span>
        <button className="btn ghost small focus-btn" aria-pressed={focus} onClick={toggleFocus}>{focus ? 'Leave focus' : 'Focus'}</button>
      </div>
      <h2>{mission.title} <small>{mission.min} min{wasDone ? ' · done' : ''}</small></h2>
      <Player mission={mission} track={track} done={wasDone || won} onWin={win}>{won && <Win mission={mission} track={track} chapter={chapter} />}</Player>
    </article>
  );
}
