import code from './code/index.js';
import basics from './basics/index.js';
import java from './java/index.js';
import pw from './pw/index.js';
import sql from './sql/index.js';
import ctf from './ctf/index.js';
import work from './work/index.js';

export const TRACKS = [code, basics, java, pw, sql, ctf, work];
export const trackById = (id) => TRACKS.find((t) => t.id === id);
export const missionsOf = (track) => track.chapters.flatMap((c) => c.missions);
export const doneIn = (missions, p) => missions.filter((m) => p.labs?.[m.id]).length;
export const nextIn = (track, p, after) => {
  const all = missionsOf(track);
  const from = after ? all.findIndex((m) => m.id === after) + 1 : 0;
  return [...all.slice(from), ...all.slice(0, from)].find((m) => !p.labs?.[m.id] && m.id !== after);
};

// The suggested order: short theory first, then code, with a break of another kind in between.
const ROUTE = [['basics', 0], ['code', 0], ['code', 1], ['code', 2], ['code', 3], ['code', 4], ['code', 5], ['java', 0], ['ctf', 0], ['basics', 1], ['java', 1], ['work', 0], ['java', 2], ['basics', 2], ['playwright', 0], ['java', 3], ['sql', 0], ['java', 4], ['basics', 3], ['work', 1], ['java', 5], ['code', 6], ['ctf', 1], ['java', 6], ['basics', 4], ['java', 7], ['playwright', 1], ['java', 8], ['sql', 1], ['work', 2], ['ctf', 2], ['basics', 5], ['sql', 2], ['java', 9], ['code', 7], ['sql', 3], ['playwright', 2], ['ctf', 3]];
/** Whoever has started the Java track already knows how to program, so the first modules are not suggested to them. */
export function nextOnRoute(p) {
  const codes = missionsOf(trackById('java')).some((m) => p.labs?.[m.id]);
  const steps = ROUTE.filter(([t, c]) => !(codes && t === 'code' && c < 6)).map(([t, c]) => ({ track: trackById(t), chapter: trackById(t).chapters[c] })).filter((s) => s.chapter);
  for (const s of steps) {
    const mission = s.chapter.missions.find((m) => !p.labs?.[m.id]);
    if (mission) return { ...s, mission };
  }
  return null;
}
export const routeCoversEverything = () => TRACKS.every((t) => t.chapters.every((_, i) => ROUTE.some(([a, b]) => a === t.id && b === i)));

const ch = (track, ...idx) => ({ track, idx });
/** What the course covers, in the words of a job ad. A skill counts when all its chapters are done. */
export const SKILLS = [
  { group: 'Programming from zero', items: [
    ['Print, variables, types, input', ch('code', 0)], ['Decisions and conditions', ch('code', 1)], ['Loops and searching', ch('code', 2)], ['Methods and first tests', ch('code', 3)],
    ['Lists, maps and records', ch('code', 4)], ['Classes, rules and interfaces', ch('code', 5)], ['Memory, recursion, bits and decimals', ch('code', 6)], ['Algorithms for interviews', ch('code', 7)]] },
  { group: 'Java', items: [
    ['Core Java: types, conditions, loops, methods', ch('java', 0)], ['Money and numbers without rounding bugs', ch('java', 1)], ['Collections: List, Map, Set', ch('java', 2)],
    ['Object-oriented Java: classes, interfaces, enums, records', ch('java', 3)], ['Exceptions and stack traces', ch('java', 4)], ['Lambdas, streams, Optional, dates', ch('java', 5)]] },
  { group: 'Test automation', items: [
    ['JUnit 5', ch('java', 6)], ['API tests in Java with REST Assured', ch('java', 7)], ['Selenium, waits, Page Objects', ch('java', 8)], ['Reviews, logs, flaky tests in Java', ch('java', 9)],
    ['Playwright + TypeScript: locators and assertions', ch('playwright', 0)], ['Playwright: network, fixtures, larger suites', ch('playwright', 1, 2)]] },
  { group: 'Testing knowledge', items: [
    ['Principles, QA and QC (ISTQB Foundation topics)', ch('basics', 0)], ['Levels, types, regression, reviews', ch('basics', 1)], ['Test design techniques', ch('basics', 2)],
    ['Scrum, Jira and Xray, risk, reporting', ch('basics', 3)], ['HTTP, environments, CI', ch('basics', 4)], ['Payments, performance, accessibility, AI', ch('basics', 5)]] },
  { group: 'Data and security', items: [
    ['SQL: read and check data', ch('sql', 0)], ['SQL: joins, groups, finding bad data', ch('sql', 1, 2, 3)], ['Web security: recon and access control', ch('ctf', 0, 1)], ['Web security: injection, tokens, chains', ch('ctf', 2, 3)]] },
  { group: 'Working in a team', items: [
    ['Bug reports that need no questions', ch('work', 0)], ['Short messages with options', ch('work', 1)], ['Decisions, triage, regression or legacy', ch('work', 2)]] },
];
export const skillMissions = ({ track, idx }) => idx.flatMap((i) => trackById(track).chapters[i]?.missions || []);
