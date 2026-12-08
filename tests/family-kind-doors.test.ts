// THE DOOR OF THE KINDS' OWN BODIES (the lead's ruling of Dec 7, 2026, 11:03 PM MT, on the family's lab run of 10:50 PM MT: a kind's sun was made and its programs linked in the first frame that drew it, MEASURED on
// a live iPhone on Sunny: two dresses, twelve buffers and two programs at the frame the icons came; the thermometers' and the crystal's drawers had no door either). Held here, for a kind's sun, a kind's thermometer
// and the crystal: WITHOUT the door the first draw makes the dresses (the fault); the door makes the dresses the frame's passes draw with and meets the programs of each pass a dress is drawn in, and of no other,
// drawing nothing; the frame's draw then makes none; with no frame, and at the step 'fill', it makes nothing.
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const dressed: { draws: number; asked: Set<string>; drawnIn: Set<string> }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    // A dress that writes down the passes its door was asked for (`asked`) and the passes it was drawn in (`drawnIn`): no GL is needed to count. Asked by a pass's name it has met that pass's program: none left.
    dressGlass: () => {
      const one = { draws: 0, asked: new Set<string>(), drawnIn: new Set<string>() };
      dressed.push(one);
      return { draw: (pass: { name: string }) => { one.draws += 1; one.drawnIn.add(pass.name); return true; }, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers: (pass?: string) => { if (pass) one.asked.add(pass); return false; }, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartDrawer, PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { createCrystalDrawer, createKindSunDrawer, createThermometerDrawer } from '../src/world/family/index';
import { CRYSTAL, KIND_SUNS, KIND_THERMOMETERS } from '../src/world/family/settings';

const config = loadConfig();
const renderer = {} as unknown as WebGLRenderer;
type Layout = 'desktop' | 'ipad' | 'iphone';

function staged(kind: string, layout: Layout) {
  const address = parseAddress(`/?kind=${kind}`, config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null };
  return stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
}
function drawAll(one: PartDrawer, frame: ReturnType<typeof staged>, part: string) {
  const objects = frame.objects.filter((object) => object.part === part);
  expect(objects.length, part).toBeGreaterThan(0);
  for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
}
function door(one: PartDrawer, layout: Layout, frame?: ReturnType<typeof staged>, step?: 'empty' | 'fill'): number {
  let calls = 1;
  while (one.warmBuffers!(renderer, layout, frame as never, step) === true) { calls += 1; if (calls > 200) throw new Error('the door never ends'); }
  return calls;
}

const sunKinds = Object.keys(KIND_SUNS) as (keyof typeof KIND_SUNS)[], thermometerKinds = Object.keys(KIND_THERMOMETERS) as (keyof typeof KIND_THERMOMETERS)[];
/** Every body of a kind the family draws: the kind that stages it, its row, and its drawer. */
const BODIES: { name: string; kind: string; part: string; make: () => PartDrawer }[] = [
  ...sunKinds.map((kind) => ({ name: `${kind}'s sun`, kind: kind as string, part: KIND_SUNS[kind].rows[0], make: () => createKindSunDrawer(kind, true)({ renderer } as never) })),
  ...thermometerKinds.map((kind) => ({ name: `${kind}'s thermometer`, kind: kind as string, part: KIND_THERMOMETERS[kind].row, make: () => createThermometerDrawer(kind)({ renderer } as never) })),
  { name: "cold's crystal", kind: 'cold', part: CRYSTAL.row, make: () => createCrystalDrawer()({ renderer } as never) },
];

describe("the family's door behind the preloader: the kinds' own bodies", () => {
  beforeEach(() => { dressed.length = 0; });

  for (const body of BODIES) for (const layout of ['desktop', 'iphone'] as const) {
    it(`${body.name} on ${layout}: the door makes the dresses of the frame's passes and meets each pass's programs, draws nothing, and the frame's draw then makes none`, () => {
      // WITHOUT the door the first draw makes them (the fault).
      const bare = body.make(), frame = staged(body.kind, layout);
      drawAll(bare, frame, body.part);
      const needed = dressed.length;
      expect(needed).toBeGreaterThan(0);
      const drawnIn = dressed.map((one) => [...one.drawnIn].sort());
      dressed.length = 0;
      // With no frame, and at the step 'fill': nothing.
      const one = body.make();
      expect(typeof one.warmBuffers).toBe('function');
      expect(door(one, layout)).toBe(1);
      expect(door(one, layout, frame, 'fill')).toBe(1);
      expect(dressed.length).toBe(0);
      // The door: the same dresses, each asked for the passes it will be drawn in and no other, and nothing drawn.
      door(one, layout, frame);
      expect(dressed.length).toBe(needed);
      expect(dressed.map((d) => [...d.asked].sort())).toEqual(drawnIn);
      expect(dressed.every((d) => d.draws === 0)).toBe(true);
      // The frame's draw: no dress more, and each is drawn.
      drawAll(one, frame, body.part);
      expect(dressed.length).toBe(needed);
      expect(dressed.every((d) => d.draws > 0)).toBe(true);
      // A door walked again makes nothing.
      door(one, layout, frame);
      expect(dressed.length).toBe(needed);
    });
  }
});
