// Row 511 (the lead's D823; the land's read of Dec 12, 2026, 9:57 PM MT), the frame's half. What is read over the
// cover answers, so the address may change while the cover stands; the first list was written for the screen the page
// opened on, the Map's slab EMPTY, and a visitor who went to the Map under the cover watched the land rise after it.
// The lists are written again for the address in hand while the cover holds (src/app/warm.ts, `coverFollows`;
// src/app/main.tsx, `addressUnderCover`), so the slab is met whole behind the cover.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { coverFollows, createWarmPlan, warmPlans, WARM_PIPELINE, type WarmAnswer } from '../src/app/warm';

const registered = ['sky', 'sea', 'map-slab', 'storm-slab', 'glass'];
const now = [WARM_PIPELINE, 'sky', 'sea', 'glass'];
const map = [WARM_PIPELINE, 'sky', 'map-slab', 'glass'];

describe('row 511: the address changed under the cover', () => {
  it('the lists are written again only while the cover holds, on a visitor\'s plan, where what the address draws is another list', () => {
    expect(coverFollows(true, 'live', now, map)).toBe(true);
    // The same parts in the same order (another place, the same screen): nothing is written again.
    expect(coverFollows(true, 'live', now, [...now])).toBe(false);
    // The cover has gone: a move on a live page is the second list's, as before.
    expect(coverFollows(false, 'live', now, map)).toBe(false);
    // A capture, the probe page and `warm=whole`: their plans meet at first use or meet every part whole.
    expect(coverFollows(true, 'first', now, map)).toBe(false);
    expect(coverFollows(true, 'whole', now, map)).toBe(false);
    expect(coverFollows(true, null, now, map)).toBe(false);
    // A view with no world lists nothing and writes nothing again.
    expect(coverFollows(true, 'live', now, [])).toBe(false);
    // One part more or one less is another list.
    expect(coverFollows(true, 'live', now, [...now, 'map-slab'])).toBe(true);
    expect(coverFollows(true, 'live', now, now.slice(0, 3))).toBe(true);
  });

  it('written for Now the Map\'s slab is made empty behind the cover and filled last after it; written again for the Map it is met whole behind the cover', () => {
    const first = warmPlans(registered, now, 'live');
    expect(first.cover.find((item) => item.part === 'map-slab')).toEqual({ part: 'map-slab', step: 'empty' });
    expect(first.after.map((item) => item.part).slice(-2)).toEqual(['map-slab', 'storm-slab']);
    const again = warmPlans(registered, map, 'live');
    expect(again.cover.find((item) => item.part === 'map-slab')).toEqual({ part: 'map-slab' });
    expect(again.after.some((item) => item.part === 'map-slab')).toBe(false);
    // The Storm's slab, one tap from the Map, is filled first after the cover (the land's own order, unchanged).
    expect(again.after[0]).toEqual({ part: 'storm-slab', step: 'fill' });
  });

  it('a walk of the list written again asks the slab\'s door with no step until it says done: the land\'s whole work, as on a page opened at the Map', () => {
    const asked: string[] = [];
    let slabLeft = 3;
    const door = (part: string, step?: 'empty' | 'fill' | 'frame'): WarmAnswer => {
      asked.push(`${part}:${step ?? 'whole'}`);
      if (part === 'map-slab' && step === undefined) { slabLeft -= 1; return slabLeft > 0 ? 'more' : 'done'; }
      return 'done';
    };
    const walk = createWarmPlan(warmPlans(registered, map, 'live').cover, door, () => 0);
    while (walk.slice() !== null);
    expect(asked.filter((one) => one.startsWith('map-slab'))).toEqual(['map-slab:whole', 'map-slab:whole', 'map-slab:whole']);
    expect(walk.read().ended).toBe(true);
    expect(walk.read().leftAtEnd).toBe(0);
  });

  it('the page asks at every change of the address it follows, and walks the new list with no frame drawn', () => {
    const page = readFileSync(new URL('../src/app/main.tsx', import.meta.url), 'utf8');
    // Asked right after the runtime is told the address, so `partsOf()` is the new screen's.
    expect(page).toMatch(/live\.follow\(now\);\s*addressUnderCover\(\);/);
    // The cover holds: it stays and has not ended. The list is written, the second begun again, and a walk started where none runs.
    expect(page).toMatch(/if \(!coverFollows\(coverStays && !preloader\.read\(\)\.ended, warmPlan, warmFor, live\.partsOf\(\)\)\) return;\s*writeWarm\(\);\s*afterOver = false;\s*if \(!walking\) void warmUp\(\);/);
    // A walk draws no frame: the tick's own line.
    expect(page).toMatch(/if \(!may \|\| walking\) \{/);
  });
});
