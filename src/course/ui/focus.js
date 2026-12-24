// Focus mode hides everything except the exercise. Remembered on this device.
import { useSyncExternalStore } from 'react';

const KEY = 'qa-practice-focus';
const listeners = new Set();
let on = false;
try { on = localStorage.getItem(KEY) === '1'; } catch { /* private mode */ }

export function toggleFocus() {
  on = !on;
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* private mode */ }
  listeners.forEach((l) => l());
}
export const useFocus = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => on);
