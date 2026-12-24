// Progress lives in localStorage. When the user signs in, it is also mirrored to Firestore.
// Every map stores explicit values (never deletes keys) so two devices can be merged safely.
import { useSyncExternalStore } from 'react';

const KEY = 'qa-practice-progress-v1';
const empty = () => ({ seen: {}, wrong: {}, cards: {}, predict: {}, labs: {}, days: {}, updatedAt: 0 });

function load() {
  try {
    return { ...empty(), ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return empty();
  }
}

const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** Small wins per day. A missed day is only an empty dot: there is no streak to lose. */
const bump = (days = {}) => ({ ...days, [dayKey(new Date())]: (days[dayKey(new Date())] || 0) + 1 });
export function lastDays(p, count = 7) {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (count - 1 - i));
    return { day: dayKey(d), label: d.toLocaleDateString('en', { weekday: 'short' }), n: p.days?.[dayKey(d)] || 0 };
  });
}

let state = load();
const listeners = new Set();
let onChange = null;

function commit(next, { silent = false } = {}) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or disabled: keep in memory */
  }
  listeners.forEach((l) => l());
  if (!silent && onChange) onChange(state);
}

export const progress = {
  get: () => state,
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  setChangeHandler(fn) {
    onChange = fn;
  },
  recordAnswer(id, correct) {
    commit({
      ...state,
      seen: { ...state.seen, [id]: (state.seen[id] || 0) + 1 },
      wrong: { ...state.wrong, [id]: correct ? 0 : 1 },
      ...(correct ? { days: bump(state.days) } : {}),
      updatedAt: Date.now(),
    });
  },
  rateCard(id, rating) {
    commit({ ...state, cards: { ...state.cards, [id]: rating }, updatedAt: Date.now() });
  },
  recordPrediction(id, correct) {
    commit({ ...state, predict: { ...state.predict, [id]: correct ? 1 : 0 }, updatedAt: Date.now() });
  },
  completeLab(id) {
    if (state.labs[id]) return;
    commit({ ...state, labs: { ...state.labs, [id]: 1 }, days: bump(state.days), updatedAt: Date.now() });
  },
  replace(next) {
    commit({ ...empty(), ...next }, { silent: true });
  },
  reset() {
    commit({ ...empty(), updatedAt: Date.now() });
  },
};

export function mergeProgress(a, b) {
  const [older, newer] = (a.updatedAt || 0) <= (b.updatedAt || 0) ? [a, b] : [b, a];
  const seen = { ...older.seen };
  for (const [id, n] of Object.entries(newer.seen || {})) seen[id] = Math.max(seen[id] || 0, n);
  const days = { ...older.days };
  for (const [day, n] of Object.entries(newer.days || {})) days[day] = Math.max(days[day] || 0, n);
  return {
    seen,
    days,
    wrong: { ...older.wrong, ...newer.wrong },
    cards: { ...older.cards, ...newer.cards },
    predict: { ...older.predict, ...newer.predict },
    labs: { ...older.labs, ...newer.labs },
    updatedAt: Math.max(a.updatedAt || 0, b.updatedAt || 0),
  };
}

export function useProgress() {
  return useSyncExternalStore(progress.subscribe, progress.get);
}
