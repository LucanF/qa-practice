// "Put the lines in order": the solution cut into lines, mixed, with a few wrong ones. Any order that runs is right.
import { useMemo, useState } from 'react';
import { shuffled } from '../../ui/shuffle.js';

/** Cuts code into movable pieces. A lonely closing brace stays with the line above it. */
export function piecesOf(code) {
  const wrapped = /^void main\(\) \{\n([\s\S]*)\n\}$/.exec(code);
  const body = wrapped && !/^\S/m.test(wrapped[1]) ? wrapped[1] : code;
  const out = [];
  for (const l of body.split('\n')) {
    const t = l.trim();
    if (!t) continue;
    if (/^\}[;)]*$/.test(t) && out.length) out[out.length - 1] += `\n${t}`; else out.push(t);
  }
  return { pieces: out, wrap: body !== code };
}
/** Gives the pieces their indentation back. */
export function join(pieces, wrap) {
  let depth = wrap ? 1 : 0;
  const lines = pieces.join('\n').split('\n').map((l) => {
    const closes = (l.match(/^[})]+/)?.[0].match(/\}/g) || []).length;
    const text = '    '.repeat(Math.max(0, depth - closes)) + l;
    const plain = l.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])'/g, '');
    depth += (plain.match(/\{/g) || []).length - (plain.match(/\}/g) || []).length;
    return text;
  });
  return wrap ? `void main() {\n${lines.join('\n')}\n}` : lines.join('\n');
}

export default function Lines({ task, onUse }) {
  const { pieces, wrap } = useMemo(() => piecesOf(task.solution), [task]);
  const all = useMemo(() => [...pieces, ...(task.decoys || [])], [pieces, task]);
  const mixed = useMemo(() => shuffled(all, task.solution), [all, task]);
  const [mine, setMine] = useState([]);
  const move = (i, by) => setMine((m) => { const n = [...m]; const [x] = n.splice(i, 1); n.splice(i + by, 0, x); return n; });
  return (
    <div className="ws-lines">
      <p>Tap the lines in the right order. {task.decoys?.length ? `${task.decoys.length} of them ${task.decoys.length > 1 ? 'are' : 'is'} wrong and must stay behind.` : ''}</p>
      <ol aria-label="Your program">
        {mine.map((k, i) => (
          <li key={k}><code>{all[k]}</code><span>
            <button onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move up: ${all[k]}`}>↑</button>
            <button onClick={() => move(i, 1)} disabled={i === mine.length - 1} aria-label={`Move down: ${all[k]}`}>↓</button>
            <button onClick={() => setMine(mine.filter((x) => x !== k))} aria-label={`Take out: ${all[k]}`}>✕</button></span></li>
        ))}
        {!mine.length && <li className="note">Your program starts here</li>}
      </ol>
      <div className="pool" aria-label="Lines to choose from">{mixed.filter((k) => !mine.includes(k)).map((k) => <button key={k} onClick={() => setMine([...mine, k])}><code>{all[k]}</code></button>)}</div>
      <button className="btn small" disabled={!mine.length} onClick={() => onUse(join(mine.map((k) => all[k]), wrap))}>Put it in the editor and run</button>
    </div>
  );
}
