// Small questions about the "Programming from zero" track that several pages ask.
import track from './index.js';

const guided = track.chapters.flatMap((c) => c.missions);
export const codeMissions = guided;
export const moduleOf = (id) => track.chapters.findIndex((c) => c.missions.some((m) => m.id === id));
/** All concepts up to and including this mission. */
export const metBefore = (id) => guided.slice(0, guided.findIndex((m) => m.id === id) + 1).map((m) => m.concept).filter(Boolean);
export const missionFor = (concept) => guided.find((m) => m.concept === concept);
/** The last guided mission of a module: whoever solves it knows the module. */
export const checkpointOf = (chapter) => chapter.missions.findLast((m) => m.kind === 'guided');

/** Per module: what is stored for people who sign in. Counts only, never the code. */
export function moduleSummary(p) {
  return track.chapters.map((c, i) => {
    const sum = (k) => c.missions.reduce((n, m) => n + (p.stats?.[m.id]?.[k] || 0), 0);
    return { module: i + 1, name: c.name, done: c.missions.filter((m) => p.labs?.[m.id]).length, of: c.missions.length, runs: sum('runs'), hints: sum('hints'), solutions: sum('solutions') };
  });
}
