// Fault 61 (the lead's ruling of Dec 5, 2026): on Places each base stands clear above its cell's label row, read from the frame's
// layout (`format.places`), and with no such word the row is the config's, to the bit.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { BASE_OVER_CELL_PX, DOME_WEATHER_DEPTH_SHARE, PLATE_THICK_M } from '../src/scenes/places/settings';
import { standInThin } from '../src/world/standin';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { config, LAYOUTS } from './camera-shared';

const frameOf = (format: Partial<WorldFormat> & Pick<WorldFormat, 'layout'>): WorldFrame => {
  const size = config.sizes[format.layout];
  return stageFrame({
    address: parseAddress('/places', config),
    format: { width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null, ...format },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
};
/** The lowest row a plate is seen on: its near lower edge, under the level camera. */
const footRow = (frame: WorldFrame, id: string): number => {
  const plate = frame.objects.find((one) => one.id === id)!;
  const { camera } = frame;
  const near = plate.at.position[2] + plate.box[2] / 2;
  const low = plate.at.position[1] - plate.box[1] / 2;
  return camera.horizonY! + (camera.focalPx * (camera.position[1] - low)) / (camera.position[2] - near);
};
const widthSeen = (frame: WorldFrame, id: string): number => {
  const one = frame.objects.find((object) => object.id === id)!;
  return (frame.camera.focalPx * one.box[0]) / (frame.camera.position[2] - one.at.position[2]);
};

describe('the Places bases stand clear above their cells (fault 61)', () => {
  it('with no word of the frame, or a null or broken one, the row is the config\'s to the bit', () => {
    for (const layout of LAYOUTS) {
      const own = frameOf({ layout });
      expect(frameOf({ layout, places: null }).objects).toEqual(own.objects);
      expect(frameOf({ layout, places: { cells: [] } }).objects).toEqual(own.objects);
      expect(frameOf({ layout, places: { cells: [{ id: 'denver-co', x: 20, y: Number.NaN, width: 166, height: 64 }] } }).objects).toEqual(own.objects);
    }
  });

  it('on iPhone today the bases reach under the cells\' top row at 685, and with the cells named they stand clear above it', () => {
    const cells = [{ id: 'denver-co', x: 20, y: 685, width: 166, height: 64 }, { id: 'nampa-id', x: 207, y: 685, width: 166, height: 64 }];
    const before = frameOf({ layout: 'iphone' });
    expect(footRow(before, 'places.plate.0')).toBeGreaterThan(685);
    const after = frameOf({ layout: 'iphone', places: { cells } });
    for (const id of ['places.plate.0', 'places.plate.1']) expect(footRow(after, id)).toBeCloseTo(685 - BASE_OVER_CELL_PX, 6);
    // The glass keeps its metres: the same boxes, standing farther, so seen a little smaller and never larger.
    for (const id of ['places.plate.0', 'places.dome.0', 'places.dome.0.weather']) {
      expect(after.objects.find((one) => one.id === id)!.box).toEqual(before.objects.find((one) => one.id === id)!.box);
      expect(widthSeen(after, id)).toBeLessThan(widthSeen(before, id));
    }
    expect(after.camera).toEqual(before.camera);
  });

  it('cells low enough move nothing, and on a frame 1.2 times the reference the row is read in that frame\'s px', () => {
    const own = frameOf({ layout: 'iphone' });
    const low = frameOf({ layout: 'iphone', places: { cells: [{ id: 'denver-co', x: 20, y: 760, width: 166, height: 64 }] } });
    expect(low.objects).toEqual(own.objects);
    // The kit's scale is the lesser of the two ratios (MOTION 12.11), so the frame is 1.2 times the reference both ways: s is 1.2.
    const width = config.sizes.iphone.width * 1.2, height = config.sizes.iphone.height * 1.2;
    const wide = frameOf({ layout: 'iphone', width, height, places: { cells: [{ id: 'denver-co', x: 24, y: 685 * 1.2, width: 200, height: 77 }] } });
    expect(footRow(wide, 'places.plate.0')).toBeCloseTo((685 - BASE_OVER_CELL_PX) * 1.2, 6);
  });

  it('the weather in each dome stands in two boxes of one part: the body the showcase\'s width, the fall from its base to the plate\'s top (the lead\'s ruling of Dec 6, 2026, 6:20 AM MT)', () => {
    for (const layout of LAYOUTS) {
      const frame = frameOf({ layout });
      const domes = frame.objects.filter((one) => /^places\.dome\.\d+$/.test(one.id));
      expect(domes.length).toBeGreaterThan(0);
      for (const dome of domes) {
        const body = frame.objects.find((one) => one.id === `${dome.id}.weather`)!;
        const fall = frame.objects.find((one) => one.id === `${dome.id}.fall`)!;
        expect([body.part, body.values.piece, fall.part, fall.values.piece]).toEqual(['dome-weather', 'body', 'dome-weather', 'fall']);
        // MOTION 12.6: the weather inside is the 0.60 m showcase, 0.70 of the dome's 0.84 m; one real size on the three layouts.
        expect(body.box[0]).toBe(config.world.sculptureWidthM);
        expect(body.box[0] / dome.box[0]).toBeCloseTo(0.6 / 0.84, 9);
        expect(body.box[2]).toBeCloseTo(config.world.sculptureWidthM * DOME_WEATHER_DEPTH_SHARE, 12);
        // The fall: under the body on its axis, from the body's base down to the plate's top, and no wider than the body.
        expect([fall.at.position[0], fall.at.position[2]]).toEqual([body.at.position[0], body.at.position[2]]);
        expect(fall.at.position[1] + fall.box[1] / 2).toBeCloseTo(body.at.position[1] - body.box[1] / 2, 12);
        expect(fall.at.position[1] - fall.box[1] / 2).toBeCloseTo(PLATE_THICK_M, 12);
        expect(fall.values.gapM).toBeCloseTo(fall.box[1], 12);
        expect(fall.box[0]).toBeLessThanOrEqual(body.box[0]);
        // Both inside the glass: the body's top under the dome's, the two no wider than it.
        expect(body.at.position[1] + body.box[1] / 2).toBeLessThan(dome.at.position[1] + dome.box[1] / 2);
        expect(body.box[0]).toBeLessThan(dome.box[0]);
        // The stand-in draws the body solid and the fall as air (its corners), so no pillar stands under a sun or a moon.
        expect(standInThin(body)).toBeNull();
        expect(standInThin(fall)).toBeGreaterThan(0);
        expect(body.values.kind).toBeNull();
      }
    }
  });
});
