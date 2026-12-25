// Pieces that several screens share: things that fly, the printer, the paper you want.
import { useLayoutEffect, useRef } from 'react';

/** Things with the same data-fly glide from their old place to the new one. */
export function useFly(dep) {
  const root = useRef(null);
  const old = useRef(new Map());
  useLayoutEffect(() => {
    const now = new Map();
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const base = root.current.getBoundingClientRect();
    for (const el of root.current.querySelectorAll('[data-fly]')) {
      for (const a of el.getAnimations()) if (a.id === 'fly') a.cancel();
      const r = el.getBoundingClientRect();
      const at = { x: r.left - base.left, y: r.top - base.top };
      const was = old.current.get(el.dataset.fly);
      now.set(el.dataset.fly, at);
      if (still || !was || Math.abs(was.x - at.x) + Math.abs(was.y - at.y) < 2) continue;
      el.animate([{ transform: `translate(${was.x - at.x}px, ${was.y - at.y}px)`, zIndex: 3 }, { transform: 'none', zIndex: 3 }], { id: 'fly', duration: 420, easing: 'cubic-bezier(.3, .9, .3, 1.1)' });
    }
    old.current = now;
  }, [dep]);
  return root;
}

export const Printer = ({ out, bad, idle }) => (
  <figure className={`pl-printer${bad ? ' bad' : ''}`}>
    <figcaption>The printer</figcaption>
    <div className="slot" aria-hidden="true"><i /></div>
    <div className="paper" aria-live="polite">{bad ? <p className="stopped">✕ Java does not start</p> : out.length ? out.map((l, i) => <p key={i}>{l}</p>) : <p className="empty">{idle || ' '}</p>}</div>
  </figure>
);
export const Wanted = ({ text }) => <figure className="pl-wanted"><figcaption>You want this</figcaption><div className="paper">{text.split('\n').map((l, i) => <p key={i}>{l}</p>)}</div></figure>;
