import { GAMES } from '../../games/index.js';
import { useProgress } from '../../lib/progress.js';
import { SKILLS, TRACKS, doneIn, missionsOf, nextOnRoute, skillMissions, trackById } from '../tracks.js';

export default function CourseMap() {
  const p = useProgress();
  const all = TRACKS.flatMap(missionsOf);
  const next = nextOnRoute(p);
  const rows = SKILLS.flatMap((g) => g.items.map(([name, ref]) => ({ name, list: skillMissions(ref) })));
  const have = rows.filter((r) => doneIn(r.list, p) === r.list.length).length;
  return (
    <>
      <h2>Course map</h2>
      <p className="lead">Everything a complete tester needs, on one page. Tick by tick, not all at once.</p>
      <div className="hero small-hero">
        <div><p className="hero-over">You are here</p><p className="hero-title">{next ? `${next.track.name}: ${next.chapter.name}` : 'At the end. All of it. 🏆'}</p><p className="note">{doneIn(all, p)} of {all.length} missions · {have} of {rows.length} skills</p></div>
        {next && <a className="btn" href={`${next.track.href}/${next.mission.id}`}>Continue</a>}
      </div>
      <div className="skill-groups">
        {SKILLS.map((g) => (
          <section key={g.group}>
            <h3>{g.group}</h3>
            <ul className="skills">
              {g.items.map(([name, ref]) => {
                const list = skillMissions(ref);
                const d = doneIn(list, p);
                const target = list.find((m) => !p.labs?.[m.id]) || list[0];
                return (
                  <li key={name} className={d === list.length ? 'complete' : d ? 'started' : undefined}>
                    <a href={`${trackById(ref.track).href}/${target.id}`}><span className="num" aria-hidden="true">{d === list.length ? '✓' : ''}</span><span>{name}</span><small>{d}/{list.length}</small></a>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <h3>Also in the app</h3>
      <ul className="also">
        {GAMES.map((g) => <li key={g.id}><a href={g.href}>{g.name}</a>: {g.say}</li>)}
        <li><a href="#/exam">Exam</a> and <a href="#/study">Study</a>: questions in ISTQB style</li>
        <li><a href="#/interview">Interview questions</a>: say the answer out loud</li>
        <li><a href="#/api-lab">API Lab</a>: a real REST API with 54 checks</li>
        <li><a href="#/terminal">Terminal Lab</a>: Linux commands for reading logs</li>
        <li><a href="#/owasp">OWASP Top 10</a>: the list, plus four small games</li>
      </ul>
      <p className="note">Missions are the practice. To work with the real tools in an IDE, go on with <a href="https://github.com/LucanF/qa-practice/tree/main/java-lab">java-lab</a> (Maven, JUnit 5, REST Assured, Selenium) and <a href="https://github.com/LucanF/qa-practice/tree/main/playwright-lab">playwright-lab</a>.</p>
    </>
  );
}
