// THE FAMILY'S HALF OF THE DOOR BEHIND THE PRELOADER (kit/03-METHOD.md part 16, line 304: after the preloader ends the counts of buffers do not rise; the lead's order of Dec 7, 2026, 3:39 AM MT). Held here: the
// plates' door dresses the plates of the frame that will be drawn at the layout's every level of `ROW_COST`, once, and links each dress's programs one a call; after it a draw at any level makes no dress; with no frame it
// makes nothing; and WITHOUT the door a step of level makes one (the fault the order names).
import { readdirSync, readFileSync } from 'node:fs';
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const dressed: { triangles: number; draws: number; warmed: number; asked: Set<string>; drawnIn: Set<string> }[] = [];
// The mocked dress's own door: this many programs a dress, one a call, "more" while one is left (as src/world/glass/dress.ts says). Asked by a pass's name it meets that pass's one program and answers that none is
// left (the world's `warmBuffers(pass)`), and writes the name down (`asked`); a draw writes down the pass it was drawn in (`drawnIn`).
const PROGRAMS = 3;
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    // A dress that writes down that it was made, how often it was drawn and how many of its programs the door met: no GL is needed to count.
    dressGlass: (_renderer: unknown, mesh: { indices: ArrayLike<number> }) => {
      const one = { triangles: mesh.indices.length / 3, draws: 0, warmed: 0, asked: new Set<string>(), drawnIn: new Set<string>() };
      dressed.push(one);
      const warmBuffers = (pass?: string) => { if (pass) { one.asked.add(pass); return false; } if (one.warmed >= PROGRAMS) return false; one.warmed += 1; return one.warmed < PROGRAMS; };
      return { draw: (pass: { name: string }) => { one.draws += 1; one.drawnIn.add(pass.name); return true; }, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { createIconsDrawer, createPlatesDrawer } from '../src/world/family/index';
import { PLATE, ROW_COST } from '../src/world/family/settings';
import { lightOf } from '../src/world/light/frame';
import { withRowCodes } from './family-row';

const config = loadConfig();
const renderer = {} as unknown as WebGLRenderer;
type Layout = 'desktop' | 'ipad' | 'iphone';
type Tier = 'final' | 'low' | 'medium' | 'high';

function staged(layout: Layout, tier: Tier) {
  const address = parseAddress(tier === 'final' ? '/?mode=capture' : '/', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier, capture: tier === 'final', diagnostic: null };
  // Restated Dec 11, 2026: the row's seven codes are given by the test (tests/family-row.ts); the family no longer fills them in for a frame with no values.
  return withRowCodes(stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config }));
}
const drawer = () => createPlatesDrawer({ renderer } as unknown as Parameters<typeof createPlatesDrawer>[0]);
/** One frame's passes of the plates, as the pipeline hands them: the glass's three, in order. */
function drawAll(one: ReturnType<typeof drawer>, frame: ReturnType<typeof staged>) {
  const objects = frame.objects.filter((object) => object.part === 'platforms');
  for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
}
/** The door, called as the world calls it, till it says no more is left: how many calls it took. */
function door(one: ReturnType<typeof drawer>, layout: Layout, frame?: ReturnType<typeof staged>): number {
  let calls = 1;
  while (one.warmBuffers!(renderer, layout, frame) === true) { calls += 1; if (calls > 500) throw new Error('the door never ends'); }
  return calls;
}
/** The plates' turns a layout's levels name: the meshes a row of one size of plate needs. */
const turnsOf = (layout: Layout) => new Set([PLATE.steps, ...Object.values(ROW_COST[layout] ?? {}).map((row) => (row.plate ?? PLATE).steps)]).size;

describe("the family's door behind the preloader: the week row's plates", () => {
  beforeEach(() => { dressed.length = 0; });

  it('the Now page stages plates, and the table of the row names more than one turn of a plate where a step makes a mesh', () => {
    expect(staged('iphone', 'high').objects.filter((object) => object.part === 'platforms').length).toBeGreaterThan(0);
    expect(turnsOf('iphone')).toBeGreaterThan(1);
  });

  it('WITHOUT the door a step of level makes a dress in its frame (the fault)', () => {
    const one = drawer();
    drawAll(one, staged('iphone', 'high'));
    const atHigh = dressed.length;
    expect(atHigh).toBeGreaterThan(0);
    drawAll(one, staged('iphone', 'low'));
    expect(dressed.length).toBeGreaterThan(atHigh);
  });

  for (const layout of ['iphone', 'ipad', 'desktop'] as const) {
    it(`${layout}: the door dresses the frame's plates at every level once, one program a call, and a draw at any level then makes none`, () => {
      const one = drawer(), calls = door(one, layout, staged(layout, 'high'));
      const made = dressed.length;
      expect(made).toBeGreaterThan(0);
      // Every level's turn of every size of plate the frame has: a multiple of the turns the table names for the layout.
      expect(made % turnsOf(layout)).toBe(0);
      // A slice is 50 ms at most: a call makes one mesh at most and links one program, or a dress's last and the next dress's first (the glass's door says "no more" with its last, as the stage's doors take it). Every program of
      // every dress was met.
      for (const dress of dressed) expect(dress.warmed).toBe(PROGRAMS);
      expect(calls).toBe(made * (PROGRAMS - 1) + 1);
      // The door draws nothing.
      for (const dress of dressed) expect(dress.draws).toBe(0);
      for (const tier of ['high', 'medium', 'low', 'high'] as const) { drawAll(one, staged(layout, tier)); expect(dressed.length).toBe(made); }
      expect(dressed.some((dress) => dress.draws > 0)).toBe(true);
      // Asked again, the door has nothing left and makes nothing.
      expect(one.warmBuffers!(renderer, layout, staged(layout, 'high'))).toBe(false);
      expect(dressed.length).toBe(made);
    });
  }

  it('a capture draws the row whole: the door makes its one turn only', () => {
    const one = drawer();
    door(one, 'iphone', staged('iphone', 'final'));
    const made = dressed.length;
    expect(new Set(dressed.map((dress) => dress.triangles)).size).toBe(1);
    drawAll(one, staged('iphone', 'final'));
    expect(dressed.length).toBe(made);
  });

  it("at the door's step 'fill' nothing is made, before the step 'empty' or after it: all of it is made at 'empty'", () => {
    const one = drawer(), frame = staged('iphone', 'high');
    expect(one.warmBuffers!(renderer, 'iphone', frame, 'fill')).toBe(false);
    expect(dressed.length).toBe(0);
    let calls = 1;
    while (one.warmBuffers!(renderer, 'iphone', frame, 'empty') === true) { calls += 1; if (calls > 500) throw new Error('the door never ends'); }
    const made = dressed.length;
    expect(made).toBeGreaterThan(0);
    expect(one.warmBuffers!(renderer, 'iphone', frame, 'fill')).toBe(false);
    expect(dressed.length).toBe(made);
    drawAll(one, staged('iphone', 'low'));
    expect(dressed.length).toBe(made);
  });

  it('with no frame named there are no plates to size: the door makes nothing and says no more is left', () => {
    const one = drawer();
    expect(one.warmBuffers!(renderer, 'iphone')).toBe(false);
    expect(dressed.length).toBe(0);
  });
});

// THE ICONS' DOOR (the lead's orders of Dec 7, 2026, 8:21 and 8:32 AM MT: the door named `small-icons` answered done while four of its programs still linked in the first frame, for the icons' drawer had no door). Held here: the
// door makes every dress the frame's passes then draw with and meets every program of each, drawing nothing; a draw of that frame after it makes no dress; asked again, at 'fill' or with no frame it makes nothing.
const iconsDrawer = () => createIconsDrawer({ renderer } as unknown as Parameters<typeof createIconsDrawer>[0]);
/** One frame's passes of the icons, as the pipeline hands them: the glass's three in order, with the frame's own light (`lightOf`), which the sun's dress is keyed by. */
function drawIcons(one: ReturnType<typeof iconsDrawer>, frame: ReturnType<typeof staged>) {
  const objects = frame.objects.filter((object) => object.part === 'small-icons');
  for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: lightOf(frame) }, frame, objects, camera: {} as never } as PartPass);
}

describe("the family's door behind the preloader: the week row's icons", () => {
  beforeEach(() => { dressed.length = 0; });

  it('WITHOUT the door the first draw makes the dresses in its frame (the fault)', () => {
    drawIcons(iconsDrawer(), staged('iphone', 'low'));
    expect(dressed.length).toBeGreaterThan(0);
  });

  for (const [layout, tier] of [['iphone', 'low'], ['iphone', 'high'], ['ipad', 'high'], ['desktop', 'high'], ['iphone', 'final']] as const) {
    it(`${layout} at ${tier}: the door makes the dresses the frame's passes draw with and meets the programs of the passes each is drawn in, and of no other; the frame's draw then makes none`, () => {
      const one = iconsDrawer(), frame = staged(layout, tier);
      door(one, layout, frame);
      const made = dressed.length;
      expect(made).toBeGreaterThan(0);
      for (const dress of dressed) { expect(dress.asked.size).toBeGreaterThan(0); expect(dress.warmed).toBe(0); expect(dress.draws).toBe(0); }
      drawIcons(one, frame);
      expect(dressed.length).toBe(made);
      // Every dress the door made is one the frame draws, or one of THE OTHER WEARS a move asks of the row's icons (the lean door, the lead's order of Dec 10, 2026, 3:18 AM MT, and ruling of 7:35 AM MT): of
      // those never more than 13 (restated Dec 11, 2026, with the sun's carry: 9 on iPhone at low and high, 13 on iPad, Desktop and at final; it was 11, the count on tree 37, 8 and 11: each code of a
      // resting sun now has the week's sun made ahead at the size the move first asks it at, where the door made one wear of that shape for all), where the door refused that morning made 27. None else is made for nothing.
      const own = dressed.filter((dress) => dress.draws > 0), others = dressed.filter((dress) => dress.draws === 0);
      expect(own.length).toBeGreaterThan(0); expect(others.length).toBeGreaterThan(0); expect(others.length).toBeLessThanOrEqual(13);
      // A PROGRAM THE FRAME NEVER DRAWS IS NOT LINKED (the lead's condition 4 of Dec 7, 2026, 8:32 AM MT), but for the other wears: the door asked each dress the frame draws for the passes the frame draws it
      // in, and for no other; and an other wear for passes the frame draws its icons in alone (at iPhone's low and high the glass's one pass).
      for (const dress of own) expect([...dress.asked].sort()).toEqual([...dress.drawnIn].sort());
      const drawnIn = new Set(own.flatMap((dress) => [...dress.drawnIn]));
      for (const dress of others) { expect(dress.asked.size).toBeGreaterThan(0); for (const name of dress.asked) expect(drawnIn.has(name)).toBe(true); }
      expect(one.warmBuffers!(renderer, layout, frame)).toBe(false);
      expect(dressed.length).toBe(made);
    });
  }

  it("at the door's step 'fill' and with no frame named nothing is made", () => {
    const one = iconsDrawer();
    expect(one.warmBuffers!(renderer, 'iphone', staged('iphone', 'low'), 'fill')).toBe(false);
    expect(one.warmBuffers!(renderer, 'iphone')).toBe(false);
    expect(dressed.length).toBe(0);
  });
});

// FAULT 1 OF THE HEAD WITH A IN IT (the lead's ruling of Dec 7, 2026, 9:46 PM MT, M1: the tree's, not this seat's). The doors above are made and held, but on the tree NOTHING CALLS THEM: no line of src/app asks the
// world's door by name (`World.warmPart`), so on a live page every dress and program of this seat is made in the first frame's own draw, and a step of level on /moon (iPhone low to medium) makes 4 buffers, 1 geometry
// and 1 program in its frame (MEASURED on 06f978e8; 0, 0, 0 with the frame's caller merged in a lab). The caller is the frame's commit d4034c89 (fault 154's head: "the caller of the world's doors by name"), held by
// origin/agent/frame-layout-read alone when this was written. THIS LINE IS AN EXPECTED FAIL: it turns red when that commit lands on the tree. Then take `.fails` off this line and the fault is closed.
describe('fault 1: the live page asks the doors by name before its first frame', () => {
  it('a line of src/app calls the world\'s door by name (turns when the frame\'s commit d4034c89, fault 154\'s head, lands)', () => {
    const app = readdirSync('src/app').filter((name) => /\.tsx?$/.test(name)).map((name) => readFileSync(`src/app/${name}`, 'utf8')).join('\n');
    expect(app).toMatch(/\.warmPart\(/);
  });
});
