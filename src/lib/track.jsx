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

export function TrackSwitcher() {
  const track = useTrack();
  return (
    <div className="track" role="radiogroup" aria-label="Track">
      {TRACKS.map((t) => (
        <button key={t.id} type="button" role="radio" aria-checked={track === t.id} onClick={() => setTrack(t.id)}>
          {t.id === 'game' ? '🎮 ' : t.id === 'web' ? '🌐 ' : ''}{t.label}
        </button>
      ))}
    </div>
  );
}
