// Each plate's top over the water, as the water writes it for the mark of the plate's tight image (fault 107, way
// one; the lead's ruling (a), Dec 6, 6:19 AM MT: "with a pin that the top you write equals the family's for every
// plate on the three sizes, so a change of theirs is told by the test and not by the eye").
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { plateAt } from '../src/world/family';
import { WATER } from '../src/world/water/settings';
import { plateDiscs } from '../src/world/water/stand';
import { FAMILY_PLATE_PART, plateTops } from '../src/world/water/plateTop';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
/** How many plates Now stages. */
const NOW_PLATES = 7;
/** Places in the loop, in bars: its start, and places where a plate stands lifted and tipped. */
const BARS = [0, 0.4, 1, 1.3, 3.25];
// A plate's top stands over the water and under a fifth of its width, on every size.
const TOP_MOST_OF_WIDTH = 0.2;

function frameOf(route: string, layout: Layout, motionBars = 0): WorldFrame {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress(route, config),
    format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
}

describe('each plate\'s top, written by the water from the family\'s own', () => {
  it.each(LAYOUTS)('Now on %s: the top written for every plate is the family\'s middle and half its thickness, at every place in the loop', (layout) => {
    for (const motionBars of BARS) {
      const frame = frameOf('/now', layout, motionBars);
      const plates = frame.objects.filter((object) => object.part === FAMILY_PLATE_PART);
      expect(plates.length).toBe(NOW_PLATES);
      const tops = plateTops(frame, WATER.platesMost);
      const discs = plateDiscs(frame.objects, WATER.platesMost);
      expect(tops.length).toBe(WATER.platesMost);
      plates.forEach((plate, index) => {
        const built = plateAt(plate, frame, plates.length);
        expect(tops[index]).toBe(built.y + built.thickM / 2);
        // The same plate as the disc beside it in the uniform: its middle and its radius.
        expect(discs[index]![0]).toBe(built.x); expect(discs[index]![1]).toBe(built.z);
        expect(discs[index]![2]).toBeCloseTo(built.widthM / 2, 12);
        expect(tops[index]!).toBeGreaterThan(0);
        expect(tops[index]!).toBeLessThan(built.widthM * TOP_MOST_OF_WIDTH);
      });
      for (let index = plates.length; index < WATER.platesMost; index += 1) expect(tops[index]).toBe(0);
    }
  });
  it('a plate that has not arrived has a top of 0: no image of what stands there', () => {
    const frame = frameOf('/now', 'desktop');
    const objects = frame.objects.map((object) => (object.part === FAMILY_PLATE_PART && object.values.index === 2
      ? { ...object, arrival: { ...(object.arrival ?? {}), opacity: 0, glass: 1, vapour: 1 } as NonNullable<typeof object.arrival> } : object));
    const tops = plateTops({ ...frame, objects }, WATER.platesMost);
    const at = objects.filter((object) => object.part === FAMILY_PLATE_PART).findIndex((object) => object.values.index === 2);
    expect(at).toBeGreaterThanOrEqual(0);
    expect(tops[at]).toBe(0);
    expect(tops.filter((top) => top > 0).length).toBe(NOW_PLATES - 1);
  });
  it.each(LAYOUTS)('Places on %s: a plate of another part has its box\'s top', (layout) => {
    const frame = frameOf('/places', layout);
    const plates = frame.objects.filter((object) => object.part === 'dome-plates');
    const tops = plateTops(frame, WATER.platesMost);
    plates.slice(0, WATER.platesMost).forEach((plate, index) => {
      expect(tops[index]).toBe(Math.max(plate.at.position[1] + (plate.box[1] * plate.at.scale[1]) / 2, 0));
    });
  });
});
