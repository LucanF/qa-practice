import { describe, expect, it } from 'vitest';
import { ACTIVITIES } from '../src/lib/activities.js';

describe('activity registry (feeds the Stats page)', () => {
  it('every lab task and game has a unique id and a group', () => {
    const items = ACTIVITIES.flatMap((a) => a.items);
    expect(items.length).toBeGreaterThan(0);
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    for (const i of items) expect(i.group, i.id).toBeTruthy();
  });
});
