// THE STAGE'S HALF OF THE DOOR BEHIND THE PRELOADER (kit/FAULTS.md 149; the lead's orders of Dec 6, 2026, 8:27, 8:55 and
// 9:03 PM MT, D312; kit/03-METHOD.md, part 16: a change of level builds nothing in its frame). Held here: the tower's and
// the rod's doors make, from the config alone and with no frame and no value, every mesh a staged Storm frame asks for on
// every layout at every level (or the layout in hand's alone, where the world hands one), ONE slice a call (line 303:
// slices of at most 50 ms: a mesh whole, or a piece of balls a counted few balls a call), saying whether more are left;
// after the door a draw at any level makes none; a rod whose marks come later is made at every level at once; the door
// does not throw with no data.
import type { WebGLRenderer } from 'three';
import { describe, expect, it, vi } from 'vitest';

const dressed: { triangles: number; draws: number; warmed: number }[] = [];
// The mocked dress's own door: this many programs a dress, one a call, "more" while one is left (as src/world/glass/dress.ts says).
const PROGRAMS = 3;
// A dress with no pipeline under it: its door does nothing and says "more" for ever.
const noPipeline = { is: false };
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    // A dress that writes down that it was made and how often it was drawn: no GL is needed to count the makes.
    dressGlass: (_renderer: unknown, mesh: { indices: ArrayLike<number> }) => {
      const one = { triangles: mesh.indices.length / 3, draws: 0, warmed: 0 };
      dressed.push(one);
      const warmBuffers = () => {
        if (noPipeline.is) return true;
        if (one.warmed >= PROGRAMS) return false;
        one.warmed += 1;
        return one.warmed < PROGRAMS;
      };
      return { draw: () => { one.draws += 1; return true; }, inner() {}, rimTimes() {}, arrival() {}, warmBuffers, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import { LAYOUTS, LEVELS } from '../src/core/config/validate';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { stormRodBox, stormSculpture } from '../src/scenes/storm/sculpture';
import { weekPillars } from '../src/scenes/week/pillars';
import type { PartContext, PartDrawer, PartPass, WarmStep } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { createRodDrawer, registerStageParts, rodKept, rodShape, rodWarmed } from '../src/world/stage';
import { ROD, TOWER } from '../src/world/stage/settings';
import { createTowerDrawer, towerAll, towerLess, towerLobes, towerMade, towerMaking, towerMakingMore, towerMesh, towerPieces, towerWarmed, type TowerPiece } from '../src/world/stage/tower';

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

type Door = { warmBuffers?(renderer: WebGLRenderer, layout: Layout): boolean | void };
/** The door met again while it says more is left, as the world's door meets it (with the layout in hand, or with none); gives the calls made. It makes at most one dress a call and does not throw. */
function warmAll(drawer: unknown, layout?: Layout): number {
  let calls = 0, more = true;
  while (more) {
    const before = dressed.length;
    more = (drawer as Door).warmBuffers!(renderer, layout as Layout) === true;
    calls += 1;
    expect(dressed.length - before).toBeLessThanOrEqual(1);
    if (calls > 400) throw new Error('The door never ends.');
  }
  return calls;
}
/**
 * The calls the dresses' own doors need after the meshes: a dress's programs one a call, and the call in which a dress
 * says "no more" goes on to the next dress, so every dress but the last costs one call less than its programs.
 */
function dressCalls(dresses: number): number {
  return dresses === 0 ? 0 : dresses * (PROGRAMS - 1) + 1;
}
/** The calls the door needs for one tower: the dish one; a piece of balls one to begin it (its first ball) and the rest of its balls over the slice's count, rounded up. */
function towerCalls(pieces: readonly TowerPiece[]): number {
  return pieces.reduce((sum, piece) => sum + (piece.name === 'base' ? 1 : 1 + Math.ceil((towerLobes(piece, pieces).lobes.length - 1) / TOWER.door.balls[piece.name])), 0);
}

describe('the stage behind the preloader: the tower', () => {
  it('the cloud is the dress\'s own until the vapour\'s body is hung: the word stands at false and the drawer asks for the glass\'s passes alone', () => {
    expect(TOWER.body.hung).toBe(false);
    const drawer = createTowerDrawer({ renderer, config, seed: 1 });
    expect(drawer.passes).toEqual(GLASS_PASSES);
    drawer.dispose?.();
  });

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
    // ONE call, ONE slice, and the call says whether more are left (kit/03-METHOD.md line 303: slices).
    const calls = warmAll(drawer);
    const after = dressed.length;
    expect(after).toBe(towerWarmed(config).length * 3);
    expect(calls).toBe(towerWarmed(config).reduce((sum, one) => sum + towerCalls(one.pieces), 0) + dressCalls(after));
    expect(calls).toBeGreaterThan(after);
    expect(dressed.every((one) => one.triangles > 0)).toBe(true);
    // Every dress's own door was met until it said no more.
    expect(dressed.every((one) => one.warmed === PROGRAMS)).toBe(true);
    for (const layout of LAYOUTS) for (const tier of LEVELS) drawAll(drawer, staged(layout, tier), 'storm-sculpture');
    expect(dressed.length).toBe(after);
    expect(dressed.filter((one) => one.draws > 0).length).toBe(after);
    // A call after the last makes nothing more and says none is left.
    expect((drawer as Door).warmBuffers!(renderer, undefined as never)).toBe(false);
    expect(dressed.length).toBe(after);
    drawer.dispose();
  });

  it('the door keeps its place: a level drawn before the door is done is not made twice, a piece the door began is ended by the draw, and the door goes on with the rest', () => {
    dressed.length = 0;
    const drawer = createTowerDrawer({ renderer, config, seed: 1 });
    // The list's first tower is Desktop's whole one; two calls leave its first piece begun and not ended.
    for (let call = 0; call < 2; call += 1) expect((drawer as Door).warmBuffers!(renderer, undefined as never)).toBe(true);
    expect(dressed.length).toBe(0);
    drawAll(drawer, staged('desktop', 'high'), 'storm-sculpture');
    expect(dressed.length).toBe(3);
    drawAll(drawer, staged('iphone', 'low'), 'storm-sculpture');
    expect(dressed.length).toBe(6);
    warmAll(drawer);
    expect(dressed.length).toBe(towerWarmed(config).length * 3);
    drawer.dispose();
  });

  it('with the layout in hand the door makes that layout\'s three levels and no other\'s, and a draw on it at any level makes none', () => {
    for (const layout of LAYOUTS) {
      dressed.length = 0;
      const drawer = createTowerDrawer({ renderer, config, seed: 1 });
      const mine = towerWarmed(config, layout);
      expect(mine.every((one) => one.layout === layout), layout).toBe(true);
      expect(warmAll(drawer, layout), layout).toBe(mine.reduce((sum, one) => sum + towerCalls(one.pieces), 0) + dressCalls(mine.length * 3));
      const after = dressed.length;
      expect(after, layout).toBe(mine.length * 3);
      for (const tier of LEVELS) drawAll(drawer, staged(layout, tier), 'storm-sculpture');
      expect(dressed.length, layout).toBe(after);
      drawer.dispose();
    }
  });

  it('a piece made a slice at a time is the piece made at once, number for number, and no call makes more balls than the slice\'s count', () => {
    for (const one of [towerWarmed(config, 'desktop')[0]!, towerWarmed(config, 'iphone').at(-1)!]) for (const piece of one.pieces) {
      const whole = towerMesh(piece, one.pieces, one.less);
      const making = towerMaking(piece, one.pieces, one.less);
      if (!making) { expect(piece.name).toBe('base'); continue; }
      const balls = TOWER.door.balls[piece.name as 'top' | 'tower'];
      expect(making.done).toBe(1);
      let was = making.done, ended = false;
      while (!ended) { was = making.done; ended = towerMakingMore(making, balls); expect(making.done - was).toBeLessThanOrEqual(balls); }
      const sliced = towerMade(making);
      for (const list of ['positions', 'normals', 'radius', 'indices'] as const) expect(Buffer.from((sliced[list] as Float32Array).buffer).equals(Buffer.from((whole[list] as Float32Array).buffer)), `${piece.name} ${list}`).toBe(true);
    }
  });

  it('without the door a level\'s first frame still makes its own, as before', () => {
    dressed.length = 0;
    const drawer = createTowerDrawer({ renderer, config, seed: 1 });
    drawAll(drawer, staged('iphone', 'high'), 'storm-sculpture');
    expect(dressed.length).toBe(3);
    drawer.dispose();
  });
});

describe('the stage behind the preloader: the dress\'s own door', () => {
  it('no dress is met while a mesh of the list is left, and then one dress call ends a door call while it says more', () => {
    for (const make of [createTowerDrawer, createRodDrawer]) {
      dressed.length = 0;
      const drawer = make({ renderer, config, seed: 1 });
      let calls = 0, meshes = 0, more = true;
      while (more) {
        const before = { made: dressed.length, warmed: dressed.reduce((sum, one) => sum + one.warmed, 0) };
        more = (drawer as Door).warmBuffers!(renderer, 'iphone') === true;
        calls += 1;
        const warmed = dressed.reduce((sum, one) => sum + one.warmed, 0) - before.warmed;
        // A call makes a slice of a mesh or meets the dresses, never both; a call on the dresses makes two programs at most
        // (the last of one dress and the first of the next).
        if (warmed > 0) { expect(dressed.length).toBe(before.made); expect(warmed).toBeLessThanOrEqual(2); } else meshes = calls;
        if (calls > 400) throw new Error('The door never ends.');
      }
      // The meshes first, every one; the dresses after, every one whole.
      expect(calls - meshes).toBe(dressCalls(dressed.length));
      expect(dressed.every((one) => one.warmed === PROGRAMS)).toBe(true);
      drawer.dispose?.();
    }
  });

  it('with no pipeline under the dresses the door says more for ever, makes every mesh once and none twice, and does not throw', () => {
    noPipeline.is = true;
    try {
      for (const make of [createTowerDrawer, createRodDrawer]) {
        dressed.length = 0;
        const drawer = make({ renderer, config, seed: 1 });
        let made = -1;
        for (let call = 0; call < 200; call += 1) expect((drawer as Door).warmBuffers!(renderer, 'iphone')).toBe(true);
        made = dressed.length;
        expect(made).toBeGreaterThan(0);
        for (let call = 0; call < 5; call += 1) expect((drawer as Door).warmBuffers!(renderer, 'iphone')).toBe(true);
        expect(dressed.length).toBe(made);
        expect(dressed.every((one) => one.warmed === 0)).toBe(true);
        drawer.dispose?.();
      }
    } finally { noPipeline.is = false; }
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

  it('with the layout in hand the rod\'s door makes that layout\'s shapes alone', () => {
    for (const layout of LAYOUTS) {
      dressed.length = 0;
      const drawer = createRodDrawer({ renderer, config, seed: 1 });
      expect(warmAll(drawer, layout), layout).toBe(rodWarmed(layout).length + dressCalls(rodWarmed(layout).length));
      expect(dressed.length, layout).toBe(new Set(LEVELS.map((tier) => rodShape({ layout, tier }))).size);
      for (const tier of LEVELS) drawAll(drawer, staged(layout, tier), 'rod');
      expect(dressed.length, layout).toBe(rodWarmed(layout).length);
      drawer.dispose();
    }
  });

  it('the door makes the rod with no marks at every shape; a draw of that rod at any level makes none', () => {
    dressed.length = 0;
    const drawer = createRodDrawer({ renderer, config, seed: 1 });
    const calls = warmAll(drawer);
    const after = dressed.length;
    expect(after).toBe(rodWarmed().length);
    expect(calls).toBe(after + dressCalls(after));
    expect(dressed.every((one) => one.warmed === PROGRAMS)).toBe(true);
    expect((drawer as Door).warmBuffers!(renderer, undefined as never)).toBe(false);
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
      // SENT in that frame (the lead's ruling of Dec 7, 2026, about 9:58 PM MT): the dress's own door is met once for each level
      // (a shape two levels share is met once a level), so each new mesh's buffers stand on the card before a step of level.
      const sent = dressed.slice(warmed).map((one) => one.warmed);
      expect(sent.every((count) => count >= 1), layout).toBe(true);
      expect(sent.reduce((sum, count) => sum + count, 0), layout).toBe(Math.min(LEVELS.length, shapes.size * PROGRAMS));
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

// THE PILLARS' DOOR (the lead's order of Dec 8, 2026, 2:10 AM MT; MEASURED by the world on live This Week: the pillars' 56
// buffers and their program were made in a shown frame, the door of their drawer made nothing). A rod of the stage that is
// not the Storm page's is told by its staged object, so its door is met BY NAME with the frame that will be drawn
// (`World.warmPart`) and makes that frame's own rods of its part, at every shape of the layout in hand, one mesh a call.
describe('the stage behind the preloader: the pillars', () => {
  /** The drawer of a part as the stage registers it (src/world/stage/index.ts, `registerStageParts`). */
  function registered(part: string): PartDrawer {
    const makes = new Map<string, (context: PartContext) => PartDrawer>();
    registerStageParts((name, make) => makes.set(name, make));
    return makes.get(part)!({ renderer, config, seed: 1 });
  }
  function week(layout: Layout, tier: Tier) {
    const address = parseAddress(tier === 'final' ? '/week?mode=capture' : '/week', config);
    const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier, capture: tier === 'final', diagnostic: null };
    return stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
  }
  type Named = { warmBuffers?(renderer: WebGLRenderer, layout: Layout, frame?: unknown, step?: WarmStep): boolean | 'wait' | void };
  /** The door met by name with the frame that will be drawn, while it says more is left; gives the calls made. At most one dress a call. */
  function warmNamed(drawer: PartDrawer, layout: Layout, frame: unknown, step?: WarmStep): number {
    let calls = 0, more = true;
    while (more) {
      const before = dressed.length;
      more = (drawer as Named).warmBuffers!(renderer, layout, frame, step) === true;
      calls += 1;
      expect(dressed.length - before).toBeLessThanOrEqual(1);
      if (calls > 400) throw new Error('The door never ends.');
    }
    return calls;
  }

  it('named with the frame that will be drawn, the door makes every pillar of it at every shape of the layout in hand, one mesh a call; a draw at any level then makes none', () => {
    for (const layout of LAYOUTS) {
      dressed.length = 0;
      const drawer = registered('pillars'), frame = week(layout, 'high');
      const pillars = frame.objects.filter((object) => object.part === 'pillars');
      expect(pillars.length, layout).toBe(7);
      const keys = new Set(pillars.flatMap((rod) => rodWarmed(layout).map((shape) => rodKept(rod, shape))));
      expect(keys.size, layout).toBeGreaterThanOrEqual(rodWarmed(layout).length);
      const calls = warmNamed(drawer, layout, frame, 'empty');
      expect(dressed.length, layout).toBe(keys.size);
      expect(calls, layout).toBe(keys.size + dressCalls(keys.size));
      expect(dressed.every((one) => one.triangles > 0 && one.warmed === PROGRAMS), layout).toBe(true);
      for (const tier of LEVELS) drawAll(drawer, week(layout, tier), 'pillars');
      expect(dressed.length, layout).toBe(keys.size);
      expect(dressed.every((one) => one.draws > 0), layout).toBe(true);
      // Met again it makes nothing and says none is left; and so at the step after the cover.
      expect((drawer as Named).warmBuffers!(renderer, layout, frame, 'empty'), layout).toBe(false);
      expect((drawer as Named).warmBuffers!(renderer, layout, frame, 'fill'), layout).toBe(false);
      expect(dressed.length, layout).toBe(keys.size);
      drawer.dispose();
    }
  });

  it('the door makes nothing where no frame is named, nor at the step after the cover of a frame that holds its pillars', () => {
    dressed.length = 0;
    const drawer = registered('pillars');
    expect((drawer as Named).warmBuffers!(renderer, 'desktop')).toBe(false);
    expect((drawer as Named).warmBuffers!(renderer, 'desktop', week('desktop', 'high'), 'fill')).toBe(false);
    expect(dressed.length).toBe(0);
    drawer.dispose();
  });

  // THE PILLARS AHEAD (the lead's ruling of Dec 10, 2026, 2:36 AM MT, point 5; MEASURED by the tools' walk on live Now to This
  // Week: the pillars' program was linked after the page said ready). This Week's pillars are the config's alone
  // (src/scenes/week/pillars.ts), so the door named with a frame that holds none of them makes them as the Storm page's rod is made.
  it('the scene stages the pillars from the one place the door reads, one box a day on the three layouts', () => {
    const ahead = weekPillars(config);
    for (const layout of LAYOUTS) {
      const pillars = week(layout, 'high').objects.filter((object) => object.part === 'pillars');
      expect(pillars.map((one) => one.box), layout).toEqual(ahead.map((one) => one.box));
      expect(pillars.map((one) => one.values[ROD.roundValue]), layout).toEqual(ahead.map((one) => one.round));
    }
  });

  it('named with a frame that holds no pillar, the door makes them from the config alone: behind the cover the first day\'s at the layout\'s shapes with its programs, after the cover the other six a mesh a call; a draw of This Week at any level then makes none', () => {
    for (const layout of LAYOUTS) {
      dressed.length = 0;
      const drawer = registered(ROD.aheadPart), other = staged(layout, 'high');
      expect(other.objects.some((object) => object.part === ROD.aheadPart), layout).toBe(false);
      const pillars = week(layout, 'high').objects.filter((object) => object.part === ROD.aheadPart), shapes = rodWarmed(layout);
      const first = new Set(shapes.map((shape) => rodKept(pillars[0], shape)));
      const keys = new Set(pillars.flatMap((rod) => shapes.map((shape) => rodKept(rod, shape))));
      // Behind the cover: the first day's alone, one mesh a call, then its dresses' programs.
      const cover = warmNamed(drawer, layout, other, 'empty');
      expect(dressed.length, layout).toBe(first.size);
      expect(cover, layout).toBe(first.size + dressCalls(first.size));
      expect(dressed.every((one) => one.triangles > 0 && one.warmed === PROGRAMS), layout).toBe(true);
      expect((drawer as Named).warmBuffers!(renderer, layout, other, 'empty'), layout).toBe(false);
      // After the cover: the other days', and none of the first twice.
      const after = warmNamed(drawer, layout, other, 'fill');
      expect(dressed.length, layout).toBe(keys.size);
      expect(after, layout).toBe(keys.size - first.size + dressCalls(keys.size - first.size));
      expect(dressed.every((one) => one.warmed === PROGRAMS), layout).toBe(true);
      for (const tier of LEVELS) drawAll(drawer, week(layout, tier), ROD.aheadPart);
      expect(dressed.length, layout).toBe(keys.size);
      expect(dressed.every((one) => one.draws > 0), layout).toBe(true);
      drawer.dispose();
    }
  });

  it('with no step named (every part whole before the first frame) the door makes all seven; the needle and the arrow are not made ahead', () => {
    dressed.length = 0;
    const drawer = registered(ROD.aheadPart), other = staged('desktop', 'high');
    warmNamed(drawer, 'desktop', other);
    expect(dressed.length).toBe(weekPillars(config).length * rodWarmed('desktop').length);
    drawer.dispose();
    for (const part of ['pressure-needle', 'wind-arrow']) {
      dressed.length = 0;
      const one = registered(part);
      for (const step of ['empty', 'fill', undefined] as const) expect((one as Named).warmBuffers!(renderer, 'desktop', other, step), part).toBe(false);
      expect(dressed.length, part).toBe(0);
      one.dispose();
    }
  });

  it('the needle and the arrow have the same door: their frame\'s own body is made behind the cover', () => {
    for (const [part, path] of [['pressure-needle', '/pressure'], ['wind-arrow', '/wind']] as const) {
      dressed.length = 0;
      const drawer = registered(part), address = parseAddress(path, config);
      const format = { layout: 'desktop', width: config.sizes.desktop.width, height: config.sizes.desktop.height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null };
      const frame = stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
      const rods = frame.objects.filter((object) => object.part === part);
      expect(rods.length, part).toBeGreaterThan(0);
      const keys = new Set(rods.flatMap((rod) => rodWarmed('desktop').map((shape) => rodKept(rod, shape))));
      warmNamed(drawer, 'desktop', frame, 'empty');
      expect(dressed.length, part).toBe(keys.size);
      drawAll(drawer, frame, part);
      expect(dressed.length, part).toBe(keys.size);
      drawer.dispose();
    }
  });

  it('the Storm page\'s rod keeps its own door: from the config alone, with or without a frame named', () => {
    dressed.length = 0;
    const drawer = registered('rod');
    warmNamed(drawer, 'desktop', staged('desktop', 'high'), 'empty');
    expect(dressed.length).toBe(rodWarmed('desktop').length);
    drawer.dispose();
  });
});
