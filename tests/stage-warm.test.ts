// THE STAGE'S HALF OF THE DOOR BEHIND THE PRELOADER (kit/FAULTS.md 149; the lead's orders of Dec 6, 2026, 8:27, 8:55 and
// 9:03 PM MT, D312; kit/03-METHOD.md, part 16: a change of level builds nothing in its frame). Held here: the tower's and
// the rod's doors make, from the config alone and with no frame and no value, every mesh a staged Storm frame asks for on
// every layout at every level, ONE mesh a call (line 303: slices), saying whether more are left; after the door a draw at
// any level makes none; a rod whose marks come later is made at every level at once; the door does not throw with no data.
import type { WebGLRenderer } from 'three';
import { describe, expect, it, vi } from 'vitest';

const dressed: { triangles: number; draws: number }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    // A dress that writes down that it was made and how often it was drawn: no GL is needed to count the makes.
    dressGlass: (_renderer: unknown, mesh: { indices: ArrayLike<number> }) => {
      const one = { triangles: mesh.indices.length / 3, draws: 0 };
      dressed.push(one);
      return { draw: () => { one.draws += 1; return true; }, inner() {}, rimTimes() {}, arrival() {}, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { LAYOUTS, LEVELS } from '../src/core/config/validate';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { stormRodBox, stormSculpture } from '../src/scenes/storm/sculpture';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { createRodDrawer, rodKept, rodShape, rodWarmed } from '../src/world/stage';
import { createTowerDrawer, towerAll, towerLess, towerPieces, towerWarmed } from '../src/world/stage/tower';

const config = loadConfig();
const renderer = { getRenderTarget: () => null, getDrawingBufferSize: (size: { set(x: number, y: number): void }) => size.set(1, 1), render() {} } as unknown as WebGLRenderer;
type Tier = 'final' | (typeof LEVELS)[number];

function staged(layout: (typeof LAYOUTS)[number], tier: Tier, values: unknown = null) {
  const address = parseAddress(tier === 'final' ? '/storm?mode=capture' : '/storm', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier, capture: tier === 'final', diagnostic: null };
  return stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: values as never, config });
}
/** One frame's passes of a part, as the pipeline hands them: the glass's three, in order. */
function drawAll(drawer: { draw(pass: PartPass): void }, frame: ReturnType<typeof staged>, part: string) {
  const objects = frame.objects.filter((object) => object.part === part);
  for (const name of GLASS_PASSES) drawer.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
}

/** The door met again while it says more is left, as the world's door will meet it; gives the calls made. It makes one dress a call and does not throw. */
function warmAll(drawer: { warmBuffers?(renderer: WebGLRenderer): unknown }): number {
  let calls = 0, more = true;
  while (more) {
    const before = dressed.length;
    more = drawer.warmBuffers!(renderer) === true;
    calls += 1;
    expect(dressed.length - before).toBe(1);
    if (calls > 200) throw new Error('The door never ends.');
  }
  return calls;
}

describe('the stage behind the preloader: the tower', () => {
  it('the scene stages the sculpture from the one place the door reads', () => {
    for (const layout of LAYOUTS) {
      const frame = staged(layout, 'final');
      expect(frame.objects.filter((object) => object.part === 'storm-sculpture'), layout).toEqual(stormSculpture(config, layout));
    }
  });

  it('the door\'s list holds the tower a staged frame asks for on every layout at every level, and no tower twice', () => {
    const warmed = towerWarmed(config);
    const keys = warmed.map((one) => one.all);
    expect(new Set(keys).size).toBe(keys.length);
    for (const layout of LAYOUTS) for (const tier of LEVELS) {
      const frame = staged(layout, tier);
      const pieces = towerPieces(frame.objects.filter((object) => object.part === 'storm-sculpture'));
      expect(keys, `${layout} ${tier}`).toContain(towerAll(pieces, towerLess(frame.format)));
    }
    // Two makes (Desktop and iPad share one), each whole at `high`; `medium` and `low` are a layout's own where they differ.
    expect(keys.length).toBeLessThanOrEqual(LAYOUTS.length * LEVELS.length);
    expect(keys.length).toBeGreaterThanOrEqual(2 * LEVELS.length);
  });

  it('the door makes every one with no frame and no value, and after it a draw at any level on any layout makes none', () => {
    dressed.length = 0;
    const drawer = createTowerDrawer({ renderer, config, seed: 1 });
    // ONE call, ONE mesh, and the call says whether more are left (kit/03-METHOD.md line 303: slices).
    const calls = warmAll(drawer);
    const after = dressed.length;
    expect(after).toBe(towerWarmed(config).length * 3);
    expect(calls).toBe(after);
    expect(dressed.every((one) => one.triangles > 0)).toBe(true);
    for (const layout of LAYOUTS) for (const tier of LEVELS) drawAll(drawer, staged(layout, tier), 'storm-sculpture');
    expect(dressed.length).toBe(after);
    expect(dressed.filter((one) => one.draws > 0).length).toBe(after);
    // A call after the last makes nothing more and says none is left.
    expect(drawer.warmBuffers!(renderer)).toBe(false);
    expect(dressed.length).toBe(after);
    drawer.dispose();
  });

  it('the door keeps its place: a level drawn before the door is done is not made twice, and the door goes on with the rest', () => {
    dressed.length = 0;
    const drawer = createTowerDrawer({ renderer, config, seed: 1 });
    for (let call = 0; call < 4; call += 1) expect(drawer.warmBuffers!(renderer)).toBe(true);
    expect(dressed.length).toBe(4);
    drawAll(drawer, staged('iphone', 'low'), 'storm-sculpture');
    expect(dressed.length).toBe(7);
    warmAll(drawer);
    expect(dressed.length).toBe(towerWarmed(config).length * 3);
    drawer.dispose();
  });

  it('without the door a level\'s first frame still makes its own, as before', () => {
    dressed.length = 0;
    const drawer = createTowerDrawer({ renderer, config, seed: 1 });
    drawAll(drawer, staged('iphone', 'high'), 'storm-sculpture');
    expect(dressed.length).toBe(3);
    drawer.dispose();
  });
});

describe('the stage behind the preloader: the rod', () => {
  it('the scene stages the rod\'s box from the one place the door reads, one box on the three layouts', () => {
    for (const layout of LAYOUTS) {
      const rod = staged(layout, 'final').objects.find((object) => object.part === 'rod');
      if (rod) expect(rod.box, layout).toEqual(stormRodBox(config));
    }
    expect(LAYOUTS.some((layout) => staged(layout, 'final').objects.some((object) => object.part === 'rod'))).toBe(true);
  });

  it('the door\'s shapes are every layout\'s at every level, each once', () => {
    const shapes = rodWarmed();
    expect(new Set(shapes).size).toBe(shapes.length);
    for (const layout of LAYOUTS) for (const tier of LEVELS) expect(shapes, `${layout} ${tier}`).toContain(rodShape({ layout, tier }));
  });

  it('the door makes the rod with no marks at every shape; a draw of that rod at any level makes none', () => {
    dressed.length = 0;
    const drawer = createRodDrawer({ renderer, config, seed: 1 });
    const calls = warmAll(drawer);
    const after = dressed.length;
    expect(after).toBe(rodWarmed().length);
    expect(calls).toBe(after);
    expect(drawer.warmBuffers!(renderer)).toBe(false);
    expect(dressed.length).toBe(after);
    for (const layout of LAYOUTS) for (const tier of LEVELS) drawAll(drawer, staged(layout, tier), 'rod');
    expect(dressed.length).toBe(after);
    drawer.dispose();
  });

  it('a rod whose marks come with a value is made at the layout\'s three levels in its first frame, and a change of level then makes none', () => {
    const values = new Map([['storm.top', { text: '50,000 ft', spoken: '', raw: 50000 }]]);
    for (const layout of LAYOUTS) {
      const first = staged(layout, 'high', values);
      const rod = first.objects.find((object) => object.part === 'rod');
      if (!rod) continue;
      expect((rod.values.marks as number[]).length, layout).toBe(5);
      dressed.length = 0;
      const drawer = createRodDrawer({ renderer, config, seed: 1 });
      warmAll(drawer);
      const warmed = dressed.length;
      drawAll(drawer, first, 'rod');
      const shapes = new Set(LEVELS.map((tier) => rodKept(rod, rodShape({ layout, tier }))));
      expect(dressed.length - warmed, layout).toBe(shapes.size);
      const made = dressed.length;
      for (const tier of LEVELS) drawAll(drawer, staged(layout, tier, values), 'rod');
      expect(dressed.length, layout).toBe(made);
      drawer.dispose();
    }
  });

  it('a capture makes its own rod alone', () => {
    dressed.length = 0;
    const drawer = createRodDrawer({ renderer, config, seed: 1 });
    const frame = staged('desktop', 'final');
    drawAll(drawer, frame, 'rod');
    expect(dressed.length).toBe(frame.objects.filter((object) => object.part === 'rod').length);
    drawer.dispose();
  });
});
