// THE SCULPTURE AND THE ROD IN THE SEA'S IMAGE (kit/FAULTS.md 144, item 1; the lead's ruling of Dec 6, 2026, 10:23 PM MT):
// OUT of the `mirror` where the table binds, at `low` on every layout and at `medium` on iPhone; IN at `high` and in
// capture. By the row of `TOWER.less`, one word a level, read by both drawers. The other passes are drawn as ever, the
// meshes are made and counted as ever. No GL: the glass's dress writes down the pass it was drawn in.
import type { WebGLRenderer } from 'three';
import { describe, expect, it, vi } from 'vitest';

const drawn: string[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return { ...real, dressGlass: () => ({ draw: (pass: { name: string }) => { drawn.push(pass.name); return true; }, inner() {}, rimTimes() {}, arrival() {}, warmBuffers: () => false, dispose() {} }) };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { LAYOUTS, LEVELS } from '../src/core/config/validate';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartDrawer, PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { createRodDrawer } from '../src/world/stage';
import { TOWER } from '../src/world/stage/settings';
import { createTowerDrawer, towerLess } from '../src/world/stage/tower';

const config = loadConfig();
const renderer = { getRenderTarget: () => null, getDrawingBufferSize: (size: { set(x: number, y: number): void }) => size.set(1, 1), render() {} } as unknown as WebGLRenderer;
const TIERS = ['final', ...LEVELS] as const;

function staged(layout: (typeof LAYOUTS)[number], tier: (typeof TIERS)[number]) {
  const address = parseAddress(tier === 'final' ? '/storm?mode=capture' : '/storm', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier, capture: tier === 'final', diagnostic: null };
  return stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
}
/** One frame of a part through the glass's three passes: the passes its dresses were drawn in. */
function passesDrawn(drawer: PartDrawer, frame: ReturnType<typeof staged>, part: string): string[] {
  drawn.length = 0;
  const objects = frame.objects.filter((object) => object.part === part);
  for (const name of GLASS_PASSES) drawer.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
  return [...drawn];
}

describe('the sculpture and the rod in the sea\'s image, by the row (fault 144, item 1)', () => {
  it('the row: in at `high` and in capture; out at `low` on every layout and at `medium` on iPhone; in at `medium` on Desktop and iPad', () => {
    expect(TOWER.less.none.mirror).toBe(true);
    for (const layout of LAYOUTS) {
      expect(towerLess({ layout, tier: 'final' }).mirror, layout).toBe(true);
      expect(towerLess({ layout, tier: 'high' }).mirror, layout).toBe(true);
      expect(towerLess({ layout, tier: 'low' }).mirror, layout).toBe(false);
      expect(towerLess({ layout, tier: 'medium' }).mirror, layout).toBe(layout !== 'iphone');
    }
  });

  for (const layout of LAYOUTS) for (const tier of TIERS) it(`${layout} ${tier}: both drawers draw in the mirror only where the row says, and in the two glass passes always`, () => {
    const frame = staged(layout, tier), inMirror = towerLess({ layout, tier }).mirror;
    const tower = createTowerDrawer({ renderer, config, seed: 1 }), rod = createRodDrawer({ renderer, config, seed: 1 });
    const pieces = frame.objects.filter((object) => object.part === 'storm-sculpture').length, rods = frame.objects.filter((object) => object.part === 'rod').length;
    expect(pieces).toBe(3);
    expect(rods).toBeGreaterThan(0);
    for (const [drawer, part, count] of [[tower, 'storm-sculpture', pieces], [rod, 'rod', rods]] as const) {
      const passes = passesDrawn(drawer, frame, part);
      expect(passes.filter((name) => name === 'mirror').length, part).toBe(inMirror ? count : 0);
      for (const name of GLASS_PASSES.slice(1)) expect(passes.filter((pass) => pass === name).length, `${part} ${name}`).toBe(count);
    }
    // The meshes are made and counted as ever: the tower's readout holds its three pieces and their triangles.
    const read = tower.info?.() as { pieces: number; triangles: number; draws: number };
    expect(read.pieces).toBe(pieces);
    expect(read.triangles).toBeGreaterThan(0);
    expect(read.draws).toBe(pieces * (inMirror ? GLASS_PASSES.length : GLASS_PASSES.length - 1));
    tower.dispose?.(); rod.dispose?.();
  });
});
