import { useEffect, useMemo, useRef, useState } from 'react';
import { createShell } from '../terminal/shell.js';
import { LAB_TASKS } from '../terminal/tasks.js';
import { progress, useProgress } from '../lib/progress.js';

const KEY = 'qa-practice-terminal-v1';
const WELCOME = { kind: 'out', text: 'Terminal Lab: a safe practice shell. Nothing you type here touches a real computer.\nType "help" to see the commands, or follow the tasks.' };

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

export default function TerminalLab() {
  const p = useProgress();
  const saved = useMemo(loadSaved, []);
  const shellRef = useRef(null);
  if (!shellRef.current) shellRef.current = createShell(saved?.state);
  const shell = shellRef.current;
  const [log, setLog] = useState(saved?.log || [WELCOME]);
  const [line, setLine] = useState('');
  const [back, setBack] = useState(null);
  const inputRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ state: shell.state, log: log.slice(-200) }));
    } catch {
      /* storage full or disabled */
    }
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [log, shell]);

  const submit = (e) => {
    e.preventDefault();
    const prompt = shell.prompt();
    const res = shell.run(line);
    const entry = { kind: 'cmd', text: `${prompt} ${line}` };
    setLog(res.clear ? [] : [...log, entry, ...(res.output ? [{ kind: res.error ? 'err' : 'out', text: res.output }] : [])]);
    setLine('');
    setBack(null);
    LAB_TASKS.forEach((t) => {
      if (!p.labs?.[t.id] && t.check(shell)) progress.completeLab(t.id);
    });
  };

  const onKey = (e) => {
    const h = shell.state.history;
    if (e.key === 'ArrowUp' && h.length) {
      e.preventDefault();
      const i = back === null ? h.length - 1 : Math.max(0, back - 1);
      setBack(i);
      setLine(h[i]);
    } else if (e.key === 'ArrowDown' && back !== null) {
      e.preventDefault();
      const i = back + 1;
      setBack(i >= h.length ? null : i);
      setLine(i >= h.length ? '' : h[i]);
    }
  };

  const reset = () => {
    localStorage.removeItem(KEY);
    shellRef.current = createShell();
    setLog([WELCOME]);
    setLine('');
  };

  const done = LAB_TASKS.filter((t) => p.labs?.[t.id]).length;
  const nextTask = LAB_TASKS.find((t) => !p.labs?.[t.id]);
  const groups = [...new Set(LAB_TASKS.map((t) => t.group))];

  return (
    <>
      <h2>Terminal Lab</h2>
      <p className="lead">
        Testers live in the terminal: reading logs, running test suites, and working with git. Practise the basics here in a
        safe sandbox. Your files and finished tasks are saved in this browser.
      </p>
      <div className="lab">
        <div className="term" onClick={() => inputRef.current?.focus()}>
          <div className="term-out" aria-live="polite">
            {log.map((l, i) => (
              <pre key={i} className={l.kind}>{l.text}</pre>
            ))}
            <div ref={endRef} />
          </div>
          <form onSubmit={submit} className="term-in">
            <label htmlFor="term-line">{shell.prompt()}</label>
            <input
              id="term-line"
              ref={inputRef}
              value={line}
              onChange={(e) => setLine(e.target.value)}
              onKeyDown={onKey}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-label="Terminal command"
            />
          </form>
        </div>
        <aside className="tasks">
          <div className="meta">
            <b>{done}/{LAB_TASKS.length} tasks done</b>
            <button className="btn ghost small" onClick={reset}>Reset sandbox</button>
          </div>
          {groups.map((g) => (
            <div key={g}>
              <h3>{g}</h3>
              <ol start={LAB_TASKS.findIndex((t) => t.group === g) + 1}>
                {LAB_TASKS.filter((t) => t.group === g).map((t) => (
                  <li key={t.id} className={p.labs?.[t.id] ? 'done' : t === nextTask ? 'current' : ''}>
                    <span aria-hidden="true">{p.labs?.[t.id] ? '✓ ' : ''}</span>
                    {t.title}
                    {t === nextTask && (
                      <details>
                        <summary>Hint</summary>
                        <code>{t.hint}</code>
                      </details>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          ))}
          {!nextTask && <p className="note">All tasks done. Keep exploring, or reset the sandbox to start over.</p>}
        </aside>
      </div>
    </>
  );
}
