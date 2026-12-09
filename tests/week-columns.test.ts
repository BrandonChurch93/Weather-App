// O26: the week row's platforms take their columns from the frame's layout (`format.week.xs`) at every width, and with no such
// word the row is the config's, to the bit. Fault 273: the platforms stand a little wider apart than the words, by the layout's
// share (`PLATE_SPREAD`), about the columns' middle.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import type { Layout } from '../src/core/config';
import { PLATE_SPREAD } from '../src/scenes/now/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { config, LAYOUTS } from './camera-shared';

const PLATES = 7;
/** The screens' builder's measure at 518 px wide: the day words stand at x 40 to 487. */
const NARROW = { width: 518, first: 40, last: 487 };

const frameOf = (format: Partial<WorldFormat> & Pick<WorldFormat, 'layout'>): WorldFrame => {
  const size = config.sizes[format.layout];
  return stageFrame({
    address: parseAddress('/', config),
    format: { width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null, ...format },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
};
/** The column a staged object's middle is seen on, CSS px of the frame, under the level camera. */
const seenX = (frame: WorldFrame, id: string): number => {
  const object = frame.objects.find((one) => one.id === id)!;
  const { camera } = frame;
  return camera.axisX + (camera.focalPx * (object.at.position[0] - camera.position[0])) / (camera.position[2] - object.at.position[2]);
};
const even = (first: number, last: number) => Array.from({ length: PLATES }, (_, i) => first + ((last - first) * i) / (PLATES - 1));
/** Where the platforms stand for these columns: spread about the columns' middle by the layout's share. */
const spreadOf = (xs: readonly number[], layout: Layout): number[] => {
  const middle = xs.reduce((sum, x) => sum + x, 0) / xs.length;
  return xs.map((x) => middle + (x - middle) * PLATE_SPREAD[layout]);
};

describe("the week row's columns (O26)", () => {
  it('with no word of the frame, or a null one, or one of another count, the row is the config\'s to the bit', () => {
    for (const layout of LAYOUTS) {
      const own = frameOf({ layout });
      expect(frameOf({ layout, week: null }).objects).toEqual(own.objects);
      expect(frameOf({ layout, week: { xs: [10, 20, 30], y: 300, widthPx: 20 } }).objects).toEqual(own.objects);
      expect(frameOf({ layout, week: { xs: even(40, 300).map((x, i) => (i === 2 ? Number.NaN : x)), y: 300, widthPx: 20 } }).objects).toEqual(own.objects);
    }
  });

  it('each platform and its icon are seen at their day\'s column, spread by the layout\'s share, on the three reference frames', () => {
    for (const layout of LAYOUTS) {
      const width = config.sizes[layout].width;
      const xs = even(width * 0.11, width * 0.93);
      const frame = frameOf({ layout, week: { xs, y: 0, widthPx: 1 } });
      spreadOf(xs, layout).forEach((x, index) => {
        expect(seenX(frame, `now.plate.${index}`), `${layout} plate ${index}`).toBeCloseTo(x, 6);
        expect(seenX(frame, `now.plate.${index}.icon`), `${layout} icon ${index}`).toBeCloseTo(x, 6);
      });
    }
  });

  it('at 518 px wide the seven platforms stand under the seven day words, with and without a ring the frame names', () => {
    const xs = even(NARROW.first, NARROW.last);
    const height = config.sizes.iphone.height;
    for (const ring of [null, { x: NARROW.width / 2, y: 380, radiusPx: 150 }]) {
      const frame = frameOf({ layout: 'iphone', width: NARROW.width, height, ring, week: { xs, y: 0, widthPx: 1 } });
      spreadOf(xs, 'iphone').forEach((x, index) => expect(seenX(frame, `now.plate.${index}`), `plate ${index}, ring ${ring ? 'named' : 'none'}`).toBeCloseTo(x, 6));
      // The spread is small: no platform leaves its word by a px and a half at this width.
      xs.forEach((x, index) => expect(Math.abs(seenX(frame, `now.plate.${index}`) - x), `plate ${index}`).toBeLessThan(1.5));
      // Without the word the row keeps the config's pitch and misses the words (the fault O26 names).
      const before = frameOf({ layout: 'iphone', width: NARROW.width, height, ring });
      expect(Math.abs(seenX(before, 'now.plate.0') - xs[0])).toBeGreaterThan(8);
    }
  });

  it('nothing but the platforms and their icons moves', () => {
    const xs = even(60, 330);
    const own = frameOf({ layout: 'iphone' });
    const moved = frameOf({ layout: 'iphone', week: { xs, y: 0, widthPx: 1 } });
    const rest = (frame: WorldFrame) => frame.objects.filter((one) => !one.id.startsWith('now.plate.'));
    expect(rest(moved)).toEqual(rest(own));
    expect(moved.camera).toEqual(own.camera);
  });
});
