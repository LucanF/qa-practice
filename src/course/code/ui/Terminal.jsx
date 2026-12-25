// The terminal of the workspace. While a program waits for input, the line belongs to the program.
import { useEffect, useRef, useState } from 'react';

export default function Terminal({ log, prompt, waiting, busy, onLine, history }) {
  const [line, setLine] = useState('');
  const [back, setBack] = useState(null);
  const input = useRef(null);
  const box = useRef(null);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [log, waiting, busy]);
  useEffect(() => { if (waiting) input.current?.focus({ preventScroll: true }); }, [waiting, log]);
  const key = (e) => {
    if (waiting || !history.length || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const i = e.key === 'ArrowUp' ? Math.max(0, (back ?? history.length) - 1) : (back ?? history.length) + 1;
    setBack(i >= history.length ? null : i);
    setLine(history[i] || '');
  };
  return (
    <div className="ws-term" ref={box} onClick={() => !String(window.getSelection()) && input.current?.focus({ preventScroll: true })}>
      <div role="log" aria-label="Terminal" data-testid="terminal">{log.map((l, i) => <pre key={i} className={l.kind}>{l.text}</pre>)}</div>
      <form onSubmit={(e) => { e.preventDefault(); if (busy) return; onLine(line); setLine(''); setBack(null); }}>
        <label htmlFor="ws-line">{waiting ? '›' : prompt}</label>
        <input id="ws-line" ref={input} value={line} onChange={(e) => setLine(e.target.value)} onKeyDown={key} autoComplete="off" autoCapitalize="off" spellCheck="false"
          aria-label={waiting ? 'The program waits for your answer' : 'Command'} placeholder={busy ? busy : waiting ? 'The program waits: type your answer, then Enter' : 'java Main.java, or help'} />
      </form>
    </div>
  );
}
