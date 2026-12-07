// THE DOMES' PLATES OF PLACES (the stage's row `dome-plates`; approved Desktop 16; the lead's words of Dec 7, 2026, 10:36 and 10:43 AM MT: "your own drawer answers the row and reads the
// object's box", "as a second function that reads the object's box; plateAt keeps its meaning"): the week row's plate, still, as wide and as thick as the stage's box, by the plates' own
// drawer and door, asked by the row's name. The water reads such a plate's top as its box's (src/world/water/plateTop.ts): held equal here.
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const dressed: { triangles: number; draws: number; places: number[][] }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    // A dress that writes down that it was made, how often it was drawn and where: no GL is needed to count.
    dressGlass: (_renderer: unknown, mesh: { indices: ArrayLike<number> }) => {
      const one = { triangles: mesh.indices.length / 3, draws: 0, places: [] as number[][] };
      dressed.push(one);
      return { draw: (_pass: unknown, model: { elements: number[] }) => { one.draws += 1; one.places.push([...model.elements]); return true; }, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, warmBuffers: () => false, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartFactory, PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { boxPlateAt, createPlatesDrawer, registerFamilyParts } from '../src/world/family/index';
import { plateTop } from '../src/world/family/geometry';
import { BUDGET, DOME_PLATES } from '../src/world/family/settings';
import { plateTops } from '../src/world/water/plateTop';

const config = loadConfig();
const renderer = {} as unknown as WebGLRenderer;
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
type Tier = 'final' | 'low' | 'high';

function staged(layout: (typeof LAYOUTS)[number], tier: Tier = 'final', bars = 0) {
  const address = parseAddress(tier === 'final' ? '/places?mode=capture' : '/places', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier, capture: tier === 'final', diagnostic: null };
  return stageFrame({ address, format: format as never, motionBars: bars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
}
const platesOf = (frame: ReturnType<typeof staged>) => frame.objects.filter((object) => object.part === 'dome-plates');

describe("the domes' plates of Places: the row's plate, still, in the stage's box", () => {
  beforeEach(() => { dressed.length = 0; });

  it('the family answers the row', () => {
    const rows = new Map<string, PartFactory>();
    registerFamilyParts((name, factory) => rows.set(name, factory));
    expect(DOME_PLATES).toBe('dome-plates');
    expect(rows.has(DOME_PLATES)).toBe(true);
    for (const layout of LAYOUTS) expect(platesOf(staged(layout)).length, layout).toBeGreaterThanOrEqual(1);
  });

  it('a still plate stands in its own box: the stage\'s middle, width and thickness, no tip, no rise with the loop', () => {
    for (const layout of LAYOUTS) {
      const rest = platesOf(staged(layout)), later = platesOf(staged(layout, 'final', 1.37));
      rest.forEach((plate, n) => {
        const at = boxPlateAt(plate), [x, y, z] = plate.at.position;
        expect([at.x, at.y, at.z, at.tipDeg]).toEqual([x, y, z, 0]);
        expect([at.widthM, at.thickM]).toEqual([plate.box[0] * plate.at.scale[0], plate.box[1] * plate.at.scale[1]]);
        expect(at.topY).toBe(y + plateTop(at.widthM, at.thickM).dish);
        expect(at.restTopY).toBe(at.topY);
        expect(boxPlateAt(later[n])).toEqual(at);
      });
    }
  });

  it('the water\'s reading of each dome plate\'s top is the drawn plate\'s own: its middle and half its thickness', () => {
    for (const layout of LAYOUTS) {
      const frame = staged(layout), plates = platesOf(frame), tops = plateTops(frame as never, plates.length);
      plates.forEach((plate, n) => { const at = boxPlateAt(plate); expect(tops[n], `${layout} ${n}`).toBeCloseTo(Math.max(at.y + at.thickM / 2, 0), 12); });
    }
  });

  it('each plate is one draw in each of the glass\'s passes at its own place, inside a medium object\'s triangles; the door makes the dress and no level of the row\'s cost is taken', () => {
    for (const layout of LAYOUTS) for (const tier of ['final', 'low', 'high'] as const) {
      dressed.length = 0;
      const one = createPlatesDrawer({ renderer } as unknown as Parameters<typeof createPlatesDrawer>[0], DOME_PLATES), frame = staged(layout, tier), objects = platesOf(frame);
      let calls = 1;
      while (one.warmBuffers!(renderer, layout, frame) === true) { calls += 1; if (calls > 50) throw new Error('the door never ends'); }
      // The plates of a layout are of one size: one dress, and no second mesh for a level (the row's cost is the week row's alone).
      expect(dressed.length, `${layout} ${tier}`).toBe(1);
      for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
      expect(dressed.length, `${layout} ${tier}`).toBe(1);
      expect(dressed[0].draws, `${layout} ${tier}`).toBe(objects.length * GLASS_PASSES.length);
      expect(dressed[0].triangles).toBeLessThanOrEqual(BUDGET.medium.triangles);
      objects.forEach((plate, n) => { const e = dressed[0].places[n]; expect([e[12], e[13], e[14]], `${layout} ${n}`).toEqual([...plate.at.position]); expect([e[0], e[1], e[4], e[5]]).toEqual([1, 0, 0, 1]); });
      expect(one.info!()).toMatchObject({ family: 'dome-plates', plates: objects.length, drawsEach: 1 });
    }
  });

  it('the week row\'s drawer draws no dome plate and the domes\' no row plate', () => {
    const frame = staged('desktop'), row = createPlatesDrawer({ renderer } as unknown as Parameters<typeof createPlatesDrawer>[0]);
    while (row.warmBuffers!(renderer, 'desktop', frame) === true) { /* till none is left */ }
    expect(dressed).toHaveLength(0);
    expect((row.info!() as { family: string }).family).toBe('platforms');
  });
});
