// A word with a small explanation. Hover, tap or Enter opens it, Escape closes it. No link, no new page.
import { useId, useLayoutEffect, useRef, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { wordOf } from '../code/words.js';

export function WordText({ entry }) {
  const [name, say, code] = entry;
  return <><b>{name}</b><p>{say.split(/`([^`]+)`/g).map((s, i) => (i % 2 ? <code key={i}>{s}</code> : s))}</p>{code && <pre>{code}</pre>}</>;
}

export default function Word({ name, children }) {
  const entry = wordOf(name);
  const id = useId();
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(null);
  const btn = useRef(null);
  const tip = useRef(null);
  useLayoutEffect(() => {
    if (!open) { setAt(null); return; }
    const a = btn.current.getBoundingClientRect();
    const t = tip.current.getBoundingClientRect();
    const above = a.bottom + t.height + 12 > window.innerHeight && a.top > t.height + 12;
    setAt({ left: Math.max(10, Math.min(a.left, window.innerWidth - t.width - 10)), top: above ? a.top - t.height - 6 : a.bottom + 6 });
  }, [open]);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (e.type !== 'keydown' || e.key === 'Escape') setOpen(false); };
    const away = (e) => { if (!btn.current?.contains(e.target) && !tip.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', away);
    window.addEventListener('scroll', close, true);
    return () => { document.removeEventListener('keydown', close); document.removeEventListener('pointerdown', away); window.removeEventListener('scroll', close, true); };
  }, [open]);
  if (!entry) return children;
  return (
    <>
      <button ref={btn} type="button" className="word" aria-expanded={open} aria-describedby={open ? id : undefined}
        onClick={() => setOpen(true)} onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)} onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)} onBlur={() => setOpen(false)}>{children}</button>
      {open && createPortal(<div ref={tip} id={id} role="tooltip" className="word-tip" style={at || { left: 0, top: 0, visibility: 'hidden' }}><WordText entry={entry} /></div>, document.body)}
    </>
  );
}
