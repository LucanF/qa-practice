// Tiny store for Silk, the spider mascot. Pages tell it what happened; the Mascot component reacts.
import { useSyncExternalStore } from 'react';

let state = { mood: 'idle', msg: '', y: null, n: 0 };
const listeners = new Set();
let timer = null;

// n changes only when the spider reacts, so the component can restart its animation.
function set(next, bump = true) {
  state = { ...state, ...next, n: bump ? state.n + 1 : state.n };
  listeners.forEach((l) => l());
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];

export const LINES = {
  correct: ['Nice catch!', 'Pass ✓', 'Green build!', 'Bug squashed.', 'Exactly right.', 'Ship it!'],
  wrong: ['Hmm, a regression.', 'Read the explanation…', 'Logged it. Try again later.', 'Every tester misses one.', 'Not quite!'],
  cheer: ['Passing score!', 'Release approved!', 'Zero blockers!'],
  low: ['Retest the misses?', 'Back to the specs!', 'Next run will be better.'],
  tips: [
    'Test the boundaries: min, max, just outside.',
    'A bug report needs steps, expected and actual.',
    'Try the double click. Always the double click.',
    'Empty input is still input.',
    'Retest the fix, then regression around it.',
    'What happens offline?',
    'Severity is impact. Priority is urgency.',
    'I only eat bugs that are reproducible.',
  ],
};

/** mood: idle | think | happy | sad | cheer | sleep. el: optional element to move next to. */
export function react(mood, el, msg) {
  clearTimeout(timer);
  let y = state.y;
  if (el && typeof window !== 'undefined') {
    const r = el.getBoundingClientRect();
    y = Math.round(Math.min(Math.max(r.top + r.height / 2 - 40, 90), window.innerHeight - 140));
  }
  const text = msg ?? (mood === 'happy' ? pick(LINES.correct) : mood === 'sad' ? pick(LINES.wrong) : mood === 'cheer' ? pick(LINES.cheer) : '');
  set({ mood, msg: text, y });
  if (text) timer = setTimeout(() => set({ msg: '' }, false), 3200);
}

export function rest() {
  clearTimeout(timer);
  set({ mood: 'idle', msg: '', y: null });
}

export function tip() {
  react('happy', null, pick(LINES.tips));
}

export function useMascot() {
  return useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => state);
}
