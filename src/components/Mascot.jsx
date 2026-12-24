import { useEffect, useRef, useState } from 'react';
import { useMascot, rest, tip, react } from '../lib/mascot.js';
import { BODY, HIGHLIGHT, LEGS_A, LEGS_B, FACES, PUPILS } from './spider-pixels.js';

const HIDE_KEY = 'qa-practice-mascot-hidden-v1';
const REST_Y = 118;
const SLEEP_AFTER = 45000;

export function useMascotHidden() {
  const [hidden, setHidden] = useState(() => {
    try {
      return localStorage.getItem(HIDE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const toggle = () => {
    const next = !hidden;
    setHidden(next);
    try {
      localStorage.setItem(HIDE_KEY, next ? '1' : '0');
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event('mascot-visibility'));
  };
  useEffect(() => {
    const sync = () => {
      try {
        setHidden(localStorage.getItem(HIDE_KEY) === '1');
      } catch {
        /* ignore */
      }
    };
    window.addEventListener('mascot-visibility', sync);
    return () => window.removeEventListener('mascot-visibility', sync);
  }, []);
  return [hidden, toggle];
}

// Silk: a 2-bit pixel spider that hangs on a thread beside the page and reacts to answers.
// Everything that moves is a transform or opacity change, so it stays on the compositor.
export default function Mascot({ route, corner = false }) {
  const { mood, msg, y, n } = useMascot();
  const [hidden] = useMascotHidden();
  const pupils = useRef(null);
  const bug = useRef(null);

  useEffect(() => rest(), [route]);

  // Eyes follow the pointer, one pixel at a time. No React renders: we set the attribute directly.
  useEffect(() => {
    let frame = 0;
    let px = 0;
    let py = 0;
    let idleTimer = setTimeout(() => react('sleep', null, 'z z z'), SLEEP_AFTER);
    const update = () => {
      frame = 0;
      const el = bug.current;
      if (!el || !pupils.current) return;
      const r = el.getBoundingClientRect();
      const dx = px > r.left + r.width * 0.55 ? 1 : 0;
      const dy = py > r.top + r.height * 0.45 ? 1 : 0;
      pupils.current.setAttribute('transform', `translate(${dx} ${dy})`);
    };
    const onMove = (e) => {
      px = e.clientX;
      py = e.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    };
    const wake = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => react('sleep', null, 'z z z'), SLEEP_AFTER);
    };
    const onActivity = (e) => {
      wake();
      if (e.type === 'pointermove') onMove(e);
    };
    window.addEventListener('pointermove', onActivity, { passive: true });
    window.addEventListener('keydown', onActivity);
    window.addEventListener('pointerdown', onActivity, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(idleTimer);
      window.removeEventListener('pointermove', onActivity);
      window.removeEventListener('keydown', onActivity);
      window.removeEventListener('pointerdown', onActivity);
    };
  }, []);

  // Wake up from sleep on the next interaction.
  useEffect(() => {
    if (mood !== 'sleep') return undefined;
    const wakeUp = () => rest();
    window.addEventListener('pointerdown', wakeUp, { once: true });
    window.addEventListener('keydown', wakeUp, { once: true });
    return () => {
      window.removeEventListener('pointerdown', wakeUp);
      window.removeEventListener('keydown', wakeUp);
    };
  }, [mood]);

  if (hidden) return null;
  const top = y ?? REST_Y;
  const face = FACES[mood] || FACES.idle;
  const eyesOpen = mood === 'idle' || mood === 'think';

  return (
    <div className={`silk m-${mood}${corner ? ' corner' : ''}`} style={{ '--y': `${top}px`, '--s': (top + 4) / (window.innerHeight || 800), '--d': 14 / (window.innerHeight || 800) }} aria-hidden="true">
      <span className="silk-thread" />
      <div className="silk-move">
        {msg && (
          <p className="silk-say" key={n}>
            {msg}
          </p>
        )}
        <button type="button" tabIndex={-1} className="silk-bug" ref={bug} onClick={tip} key={`b${n}`}>
          <svg viewBox="0 0 20 14" width="80" height="56" shapeRendering="crispEdges">
            <g className="legs-a" fill="var(--ink-spider)"><path d={LEGS_A} /></g>
            <g className="legs-b" fill="var(--ink-spider)"><path d={LEGS_B} /></g>
            <path d={BODY} fill="var(--ink-spider)" />
            <path d={HIGHLIGHT} fill="#6a6e86" />
            {face.M && <path d={face.M} fill="#6a6e86" />}
            {face.W && <path d={face.W} fill="#f8f9f4" />}
            {face.Y && <path d={face.Y} fill="#ffd84a" />}
            {eyesOpen && <path ref={pupils} d={PUPILS} fill="var(--ink-spider)" />}
          </svg>
        </button>
      </div>
    </div>
  );
}
