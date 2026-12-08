// THE LAND'S DOOR, FILLED BY THE STAGE'S OWN LINE (the lead's point 5 of Dec 7, 2026, 12:08 AM MT; the land's seam,
// src/world/land/index.ts and storm.ts, `layingOf`; the stage's, src/scenes/map/land.ts and src/scenes/storm/land.ts):
// the land's door behind the preloader makes a layout's bodies only where the stage tells that layout's laying with no
// frame. Held here on the land's own drawers given the stage's own givens, not a test's: the door makes the Map's body and
// its two lighter ones, and the Storm's one body, before any frame; and with the line taken out it makes none. The glass
// is not drawn here: its dress is stood in for by one that counts, as in tests/land-door.test.ts.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

const made = vi.hoisted(() => ({ dresses: 0 }));
vi.mock('../src/world/land/valleys', async (real) => ({
  ...(await real<typeof import('../src/world/land/valleys')>()),
  drawValleys: (_renderer: unknown, of: { index: Uint32Array | Uint16Array }) => {
    let warmed = false;
    return { pieces: 0, triangles: of.index.length / 3, draw: () => undefined, warm: () => { if (warmed) return false; warmed = true; return true; }, dispose: () => undefined };
  },
}));
vi.mock('../src/world/glass/dress', () => ({
  GLASS_PASSES: ['a', 'b', 'c'],
  dressGlass: () => {
    made.dresses += 1;
    return { draw: () => true, warmBuffers: () => false, dispose: () => undefined };
  },
}));

import type { AppConfig, Layout } from '../src/core/config';
import { mapLandGiven } from '../src/scenes/map/land';
import { stormSlabGiven } from '../src/scenes/storm/land';
import { landPart } from '../src/world/land/index';
import { stormSlabPart } from '../src/world/land/storm';
import { readJson, ROOT } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const readers = {
  file: async (path: string): Promise<Uint8Array> => new Uint8Array(readFileSync(join(ROOT, 'public', path))),
  shipped: async (path: string): Promise<unknown> => JSON.parse(readFileSync(join(ROOT, path), 'utf8')),
};
type Door = { warmBuffers(renderer: unknown, layout: Layout): boolean | 'wait' | void; settled?(): Promise<unknown> | null };
/** The door called until it says no more; the caller gives way after the first call, which asks for the files. */
async function through(drawer: Door, layout: Layout): Promise<number> {
  for (let calls = 1; ; calls += 1) {
    const answer = drawer.warmBuffers(null, layout);
    const more = answer === true || answer === 'wait';
    if (!more) return calls;
    if (calls > 20_000) throw new Error('The door never ended.');
    if (calls === 1) await drawer.settled?.();
  }
}

describe('the land\'s door on the stage\'s own line', () => {
  it('the Map: the door makes the layout\'s body and its two lighter ones before any frame, and none where the line is not given', async () => {
    const given = mapLandGiven(config, readers);
    const before = made.dresses;
    await through(landPart(given)({ renderer: null } as never) as unknown as Door, 'iphone');
    // Two dresses a body, six of the three bodies (the country's own and its two lighter ones), and two of the holders.
    expect(made.dresses - before).toBe(8);
    const { layingOf: _taken, ...without } = mapLandGiven(config, readers);
    const bare = made.dresses;
    await through(landPart(without as never)({ renderer: null } as never) as unknown as Door, 'iphone');
    expect(made.dresses).toBe(bare);
  }, 180_000);

  it('the Storm\'s slab: the door makes its one body before any frame, and none where the line is not given', async () => {
    const before = made.dresses;
    await through(stormSlabPart(stormSlabGiven(config, readers))({ renderer: null } as never) as unknown as Door, 'iphone');
    // Two dresses of the one body, and two of the holders.
    expect(made.dresses - before).toBe(4);
    const { layingOf: _taken, ...without } = stormSlabGiven(config, readers);
    const bare = made.dresses;
    await through(stormSlabPart(without as never)({ renderer: null } as never) as unknown as Door, 'iphone');
    expect(made.dresses).toBe(bare);
  }, 180_000);
});
