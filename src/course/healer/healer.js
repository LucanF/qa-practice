// The learning healer: it notices what did not stick, repairs it with one short question, and asks again days later.
// Pure functions. "today" is a day number, so tests can travel in time.
import { CONCEPTS } from './concepts.js';

/** Days until the next question, after 1, 2, 3 … right answers on different days. */
export const GAPS = [1, 3, 7, 21, 60];
export const SOLID = 4;
export const dayNumber = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);

const fresh = (today) => ({ box: 1, due: today + 1, slips: 0, care: 0, at: 0 });

/** After the mission that teaches it. */
export const learned = (skill, today) => skill || fresh(today);

/** Something went wrong with it. The second time, or after opening a solution, it needs care. */
export function slipped(skill, today, { big = false } = {}) {
  const s = skill || fresh(today);
  const slips = s.slips + 1;
  return { ...s, slips, care: s.care || big || slips % 2 === 0 ? 1 : 0, box: Math.min(s.box, 2), due: Math.min(s.due, today + 1) };
}

/** An answer to a quick question. Only a question that was due moves the skill forward. */
export function answered(skill, right, today) {
  const s = skill || fresh(today);
  if (!right) return { ...s, slips: s.slips + 1, care: 1, box: 1, due: today + 1 };
  if (s.care) return { ...s, care: 0, box: 1, due: today + 1 };
  if (s.due > today) return s;
  const box = Math.min(s.box + 1, GAPS.length);
  return { ...s, box, due: today + GAPS[box - 1] };
}

export function stateOf(skill) {
  if (!skill) return 'new';
  if (skill.care) return 'care';
  return skill.box >= SOLID ? 'solid' : 'learning';
}
export const STATES = { new: 'Not met yet', learning: 'Learning', care: 'Needs care', solid: 'Solid' };

/** What to ask today: at most three, the ones that need care first. */
export function dueToday(skills = {}, today, max = 3) {
  return Object.entries(skills)
    .filter(([id, s]) => CONCEPTS[id] && s.due <= today)
    .sort(([, a], [, b]) => b.care - a.care || a.due - b.due || a.box - b.box)
    .slice(0, max)
    .map(([id]) => id);
}

/** A question for this concept that is not the last one. n: how many were asked so far. */
export const askOf = (id, n) => CONCEPTS[id].asks[n % CONCEPTS[id].asks.length];

/** One level down, to what this idea is built on. The weakest one first. */
export function underneath(id, skills = {}) {
  const needs = CONCEPTS[id]?.needs || [];
  const weight = (x) => { const s = skills[x]; return s ? s.box - s.care * 10 : 0; };
  return [...needs].sort((a, b) => weight(a) - weight(b))[0] || null;
}
