// THE RODS THE STAGE KEEPS, BY LAYOUT (the lead's D1665 item 5a, Dec 14, 2026). The rod drawer kept every mesh it had made to
// its own end: a walk across the three sizes left each layout's pillars on the card. Held here: a draw on another layout than
// the last drops what is not of the layout in hand; a walk there and back ends with the first layout's count; nothing is
// dropped between draws on one layout, at any level; what the door made with no layout in hand (for every layout) stays.
import type { WebGLRenderer } from 'three';
import { describe, expect, it, vi } from 'vitest';

const made = { count: 0, dropped: 0 };
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  // A dress that counts its making and its end: no GL is needed to count what is live.
  return { ...real, dressGlass: () => { made.count += 1; let live = true; return { draw: () => true, inner() {}, rimTimes() {}, arrival() {}, warmBuffers: () => false, dispose() { if (live) made.dropped += 1; live = false; } }; } };
});

import { parseAddress } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import { LEVELS } from '../src/core/config/validate';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartContext, PartDrawer, PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { registerStageParts, rodKept, rodWarmed } from '../src/world/stage';

const config = loadConfig();
const renderer = { getRenderTarget: () => null, getDrawingBufferSize: (size: { set(x: number, y: number): void }) => size.set(1, 1), render() {} } as unknown as WebGLRenderer;
/** The walk the lead named: iPhone, iPad, Desktop and back. */
const WALK: readonly Layout[] = ['iphone', 'ipad', 'desktop', 'ipad', 'iphone'];

function staged(route: string, layout: Layout, tier: (typeof LEVELS)[number]) {
  const address = parseAddress(route, config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier, capture: false, diagnostic: null };
  return stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
}
function registered(part: string): PartDrawer {
  const makes = new Map<string, (context: PartContext) => PartDrawer>();
  registerStageParts((name, make) => makes.set(name, make));
  return makes.get(part)!({ renderer, config, seed: 1 });
}
function drawAll(drawer: PartDrawer, frame: ReturnType<typeof staged>, part: string) {
  const objects = frame.objects.filter((object) => object.part === part);
  for (const name of GLASS_PASSES) drawer.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
}
const live = (): number => made.count - made.dropped;

describe('the rods the stage keeps', () => {
  it('This Week\'s pillars across iPhone, iPad, Desktop and back: after each size the live meshes are that layout\'s alone', () => {
    made.count = 0; made.dropped = 0;
    const drawer = registered('pillars'), counts: string[] = [], wrong: string[] = [];
    for (const layout of WALK) {
      const frame = staged('/week', layout, 'high'), pillars = frame.objects.filter((object) => object.part === 'pillars');
      expect(pillars.length, layout).toBe(7);
      for (const tier of LEVELS) drawAll(drawer, staged('/week', layout, tier), 'pillars');
      const own = new Set(pillars.flatMap((rod) => rodWarmed(layout).map((shape) => rodKept(rod, shape)))).size;
      counts.push(`${layout} live ${live()} (its own ${own}, made so far ${made.count}, dropped so far ${made.dropped})`);
      if (live() !== own) wrong.push(`${layout}: ${live()} live, its own are ${own}`);
      // Between draws on one layout nothing is dropped and nothing is made, at any level.
      const before = { ...made };
      for (const tier of LEVELS) drawAll(drawer, staged('/week', layout, tier), 'pillars');
      expect(made, layout).toEqual(before);
      expect((drawer.info?.() as { kept?: number } | undefined)?.kept, layout).toBe(live());
    }
    console.log(`KEPT RODS, the pillars across ${WALK.join(', ')}: ${counts.join('; ')}`);
    expect(wrong).toEqual([]);
    drawer.dispose();
    expect(live()).toBe(0);
  });

  it('the Storm page\'s rod made by the door with no layout in hand stays across the walk; no draw makes or drops one', () => {
    made.count = 0; made.dropped = 0;
    const drawer = registered('rod');
    type Door = { warmBuffers?(renderer: WebGLRenderer, layout?: Layout): boolean | void };
    for (let calls = 0; (drawer as Door).warmBuffers!(renderer) === true; calls += 1) if (calls > 400) throw new Error('The door never ends.');
    const after = { ...made };
    expect(after.count).toBe(rodWarmed().length);
    for (const layout of WALK) for (const tier of LEVELS) drawAll(drawer, staged('/storm', layout, tier), 'rod');
    expect(made).toEqual(after);
    drawer.dispose();
    expect(live()).toBe(0);
  });
});
