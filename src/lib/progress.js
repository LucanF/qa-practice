// Progress lives in localStorage. When the user signs in, it is also mirrored to Firestore.
// Every map stores explicit values (never deletes keys) so two devices can be merged safely.
import { useSyncExternalStore } from 'react';

const KEY = 'qa-practice-progress-v1';
const empty = () => ({ seen: {}, wrong: {}, cards: {}, predict: {}, labs: {}, days: {}, skills: {}, stats: {}, updatedAt: 0 });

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
  /** Marks several missions as done at once: "I know this already". It counts as one win. */
  completeLabs(ids) {
    const open = ids.filter((id) => !state.labs[id]);
    if (!open.length) return;
    commit({ ...state, labs: { ...state.labs, ...Object.fromEntries(open.map((id) => [id, 1])) }, days: bump(state.days), updatedAt: Date.now() });
  },
  /** One entry of the learning healer. change: (old entry or undefined) => new entry. */
  updateSkill(id, change) {
    const next = change(state.skills?.[id]);
    if (next === state.skills?.[id]) return;
    commit({ ...state, skills: { ...state.skills, [id]: { ...next, at: Date.now() } }, updatedAt: Date.now() });
  },
  /** what: runs | hints | solutions */
  count(id, what) {
    const old = state.stats?.[id] || {};
    commit({ ...state, stats: { ...state.stats, [id]: { ...old, [what]: (old[what] || 0) + 1 } }, updatedAt: Date.now() });
  },
  /** Keeps the best number of stars for a game level. */
  stars(id, n) {
    const old = state.stats?.[id] || {};
    if ((old.stars || 0) >= n) return;
    commit({ ...state, stats: { ...state.stats, [id]: { ...old, stars: n } }, updatedAt: Date.now() });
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
  // The learning healer: for each idea the newer entry wins. Counters: the higher one.
  const skills = { ...older.skills };
  for (const [id, x] of Object.entries(newer.skills || {})) if (!skills[id] || (x.at || 0) >= (skills[id].at || 0)) skills[id] = x;
  const stats = { ...older.stats };
  for (const [id, x] of Object.entries(newer.stats || {})) stats[id] = Object.fromEntries([...new Set([...Object.keys(stats[id] || {}), ...Object.keys(x)])].map((k) => [k, Math.max(stats[id]?.[k] || 0, x[k] || 0)]));
  return {
    seen,
    days,
    skills,
    stats,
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
