// The learner's chosen career track. "shared" content shows in every track.
import { useSyncExternalStore } from 'react';

export const TRACKS = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Web & software QA' },
  { id: 'game', label: 'Game QA' },
];
const KEY = 'qa-practice-track-v1';
let current = (() => {
  try {
    const t = localStorage.getItem(KEY);
    return TRACKS.some((x) => x.id === t) ? t : 'all';
  } catch {
    return 'all';
  }
})();
const listeners = new Set();

export function setTrack(t) {
  current = t;
  try {
    localStorage.setItem(KEY, t);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}
export function useTrack() {
  return useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => current);
}
export const inTrack = (item, track) => track === 'all' || item.track === 'shared' || item.track === track;

// Role level: "core" content is for testers, "lead" content is for QA leads and test managers.
export const LEVELS = [
  { id: 'all', label: 'All levels' },
  { id: 'core', label: 'Tester' },
  { id: 'lead', label: 'QA lead' },
];
const LEVEL_KEY = 'qa-practice-level-v1';
let level = (() => {
  try {
    const l = localStorage.getItem(LEVEL_KEY);
    return LEVELS.some((x) => x.id === l) ? l : 'all';
  } catch {
    return 'all';
  }
})();
const levelListeners = new Set();
export function setLevel(l) {
  level = l;
  try {
    localStorage.setItem(LEVEL_KEY, l);
  } catch {
    /* ignore */
  }
  levelListeners.forEach((fn) => fn());
}
export function useLevel() {
  return useSyncExternalStore((l) => (levelListeners.add(l), () => levelListeners.delete(l)), () => level);
}
export const inLevel = (item, lvl) => lvl === 'all' || item.level === lvl;
export const inScope = (item, track, lvl) => inTrack(item, track) && inLevel(item, lvl);

// Groups for the topic dropdown, in display order.
export const GROUPS = ['General', 'ISTQB Foundation', 'Specialist', 'Game QA', 'QA lead'];
export function groupBy(cats) {
  return GROUPS.map((g) => [g, cats.filter((c) => c.group === g)]).filter(([, list]) => list.length);
}

export function TrackSwitcher() {
  const track = useTrack();
  const lvl = useLevel();
  return (
    <div className="switchers">
      <div className="track" role="radiogroup" aria-label="Track">
        {TRACKS.map((t) => (
          <button key={t.id} type="button" role="radio" aria-checked={track === t.id} onClick={() => setTrack(t.id)}>
            {t.id === 'game' ? '🎮 ' : t.id === 'web' ? '🌐 ' : ''}{t.label}
          </button>
        ))}
      </div>
      <div className="track" role="radiogroup" aria-label="Role level">
        {LEVELS.map((l) => (
          <button key={l.id} type="button" role="radio" aria-checked={lvl === l.id} onClick={() => setLevel(l.id)}>
            {l.id === 'lead' ? '🧭 ' : ''}{l.label}
          </button>
        ))}
      </div>
    </div>
  );
}
