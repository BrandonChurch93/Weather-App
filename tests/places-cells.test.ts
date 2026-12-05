// Fault 61 (the lead's ruling of Dec 5, 2026): on Places each base stands clear above its cell's label row, read from the frame's
// layout (`format.places`), and with no such word the row is the config's, to the bit.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { BASE_OVER_CELL_PX } from '../src/scenes/places/settings';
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

  it('cells low enough move nothing, and at another width the row is read in that frame\'s px', () => {
    const own = frameOf({ layout: 'iphone' });
    const low = frameOf({ layout: 'iphone', places: { cells: [{ id: 'denver-co', x: 20, y: 760, width: 166, height: 64 }] } });
    expect(low.objects).toEqual(own.objects);
    const width = config.sizes.iphone.width * 1.2;
    const wide = frameOf({ layout: 'iphone', width, places: { cells: [{ id: 'denver-co', x: 24, y: 685 * 1.2, width: 200, height: 77 }] } });
    expect(footRow(wide, 'places.plate.0')).toBeCloseTo((685 - BASE_OVER_CELL_PX) * 1.2, 6);
  });
});
