// All checks of the last run, with what was expected and what came out.
const lines = (s = '') => s.replace(/\s+$/, '').split('\n');

/** The first line that differs: [number, wanted, got], or null. */
export function firstDifference(want, got) {
  const a = lines(want);
  const b = lines(got);
  for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] ?? '').trimEnd() !== (b[i] ?? '').trimEnd()) return [i + 1, a[i], b[i]];
  return null;
}

function Compare({ want, got }) {
  const at = firstDifference(want, got)?.[0];
  const side = (title, text) => <div><b>{title}</b><pre>{lines(text).map((l, i) => <span key={i} className={i + 1 === at ? 'off' : undefined}>{l || ' '}{'\n'}</span>)}</pre></div>;
  return <div className="ws-compare">{side('Expected', want)}{side('Yours', got || '(nothing printed)')}</div>;
}

export default function Tests({ result }) {
  if (!result) return <p className="ws-empty">Press <b>Run</b>. The checks of this task appear here.</p>;
  if (result.error || (result.crash && !result.checks?.length)) return <p className="ws-empty">The program must run first. The terminal says what stopped it.</p>;
  return (
    <ul className="ws-checks">
      {result.checks.map((c, i) => (
        <li key={i} className={c.ok ? 'ok' : 'bad'}>
          <span aria-hidden="true">{c.ok ? '✓' : '✗'}</span>
          <div><b>{c.name}</b><span className="visually-hidden">{c.ok ? ' passed' : ' failed'}</span>
            {!c.ok && (c.output ? <Compare want={c.want} got={c.got} /> : c.msg ? <p>{c.msg.replaceAll('`', '')}</p> : <p>expected <code>{c.want}</code>, got <code>{c.got}</code></p>)}
          </div>
        </li>
      ))}
    </ul>
  );
}
