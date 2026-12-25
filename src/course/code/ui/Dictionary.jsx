// The small dictionary as a dialog: search, read, close. The code behind it stays as it is.
import { useEffect, useRef, useState } from 'react';
import { WordText } from '../../ui/Word.jsx';
import { JAVA_WORDS, WORDS } from '../words.js';

const ALL = [...new Map([...Object.values(WORDS), ...Object.values(JAVA_WORDS)].map((e) => [e[0].toLowerCase(), e])).values()].sort((a, b) => a[0].localeCompare(b[0]));

export default function Dictionary({ onClose }) {
  const ref = useRef(null);
  const [find, setFind] = useState('');
  useEffect(() => { ref.current.showModal(); }, []);
  const hits = ALL.filter(([name, say]) => `${name} ${say}`.toLowerCase().includes(find.trim().toLowerCase()));
  return (
    <dialog ref={ref} className="ws-words" aria-label="Words" onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()}>
      <div>
        <div className="bar-top"><h3>Words</h3><input type="text" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search" aria-label="Search the words" autoFocus /><button className="btn ghost small" onClick={() => ref.current.close()}>Close</button></div>
        <ul>{hits.map((e) => <li key={e[0]}><WordText entry={e} /></li>)}{!hits.length && <li>Not here. Try a shorter word.</li>}</ul>
      </div>
    </dialog>
  );
}
