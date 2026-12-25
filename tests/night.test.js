import { describe, expect, it } from 'vitest';
import { COMMANDS, LEVELS } from '../src/games/night/levels.js';
import { framesOf, score, sizeOf, startOf } from '../src/games/night/play.js';
import { trackById } from '../src/course/tracks.js';

describe("Silk's Night Shift", () => {
  it.each(LEVELS.map((l) => [l.id, l]))('%s has sound maps', (_, l) => {
    for (const rows of l.nights) {
      const all = rows.join('');
      expect(new Set(rows.map((r) => r.length)).size).toBe(1);
      expect(all).toMatch(/^[#.oELabc^>v<]+$/);
      expect(all.match(/[\^>v<]/g)).toHaveLength(1);
      expect(all.match(/[EL]/g)).toHaveLength(1);
      // Nobody can walk off the map: the edge is wall or door.
      const edge = rows[0] + rows.at(-1) + rows.map((r) => r[0] + r.at(-1)).join('');
      expect(edge).toMatch(/^[#EL]+$/);
      expect(startOf(rows).dir).toBeTypeOf('number');
    }
    if (l.routes) { expect(l.routes).toHaveLength(l.nights.length); expect(l.routes.flat().every((w) => ['left', 'right'].includes(w))).toBe(true); }
  });
  it('the solution earns the star for short code, and every link and command exists', () => {
    const lessons = trackById('code').chapters.flatMap((c) => c.missions.map((m) => m.id));
    for (const l of LEVELS) {
      expect(sizeOf(l.solution), l.id).toBeLessThanOrEqual(l.par);
      expect(lessons).toContain(`code-${l.learn}`);
      for (const c of l.adds) expect(COMMANDS[c]).toBeTruthy();
    }
  });
  it('counts parts, not lines, braces or comments', () => {
    expect(sizeOf('void main() {\n  // move(); move();\n  move(); move();\n}')).toBe(2);
    expect(sizeOf('void main() { for (int i = 0; i < 3; i++) { if (onBug()) { grab(); } else { move(); } } }')).toBe(4);
    expect(sizeOf('void main() { go(); }\nvoid go() { move(); }')).toBe(3);
  });
  it('turns reports into frames and a verdict', () => {
    const level = { nights: [['#####', '#>oE#', '#####']], par: 3 };
    const silk = (...f) => ({ kind: 'SILK', f: f.map(String) });
    const events = [{ kind: 'NIGHT', f: ['0'] }, { kind: 'GO', f: ['2'] }, silk('move', 2, 1, 1, 1), silk('grab', 2, 1, 1, 2), silk('move', 3, 1, 1, 3), silk('home', 3, 1, 1, 3)];
    const nights = framesOf(events, level.nights);
    expect(nights[0].frames.map((f) => f.kind)).toEqual(['start', 'move', 'grab', 'move', 'home']);
    expect(nights[0].frames[1].line).toBe(2);
    expect(score(level, nights, 3)).toEqual({ home: true, bugs: true, short: true });
    expect(score(level, framesOf([...events.slice(0, 3), silk('lost', 2, 1, 1, 1)], level.nights), 1).home).toBe(false);
  });
});
