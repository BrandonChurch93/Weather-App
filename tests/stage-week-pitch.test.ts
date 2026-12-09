// Fault 273: how far apart the week row's plates stand against their days' words (`PLATE_SPREAD`, src/scenes/now/settings.ts).
// Each layout's share is the least squares slope of the plates' middles measured on its approved picture (`PLATES_SEEN_X`) on the
// frame's seven day columns of its reference frame, and staged on that frame the plates stand that near the picture's.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { PLATE_COUNT, PLATE_SPREAD, PLATES_SEEN_X } from '../src/scenes/now/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { weekColumns } from '../src/ui/frame/week';
import { frameLayout } from '../src/ui/layout/layout';
import { config, LAYOUTS } from './camera-shared';

/** How near the share stands to the slope: it is written to four places. */
const SHARE_WITHIN = 1e-4;
/**
 * The furthest a staged plate's middle may stand from the picture's, CSS px, by layout: what the measure leaves (Desktop's picture
 * is itself uneven by up to 3.4 px; iPhone's whole row stands 0.6 px right of the picture's).
 */
const FURTHEST_PX: Readonly<Record<Layout, number>> = { desktop: 3.5, ipad: 0.9, iphone: 1.1 };
/** The furthest before the spread (the row on the words' own columns), CSS px: the mend may not make a layout worse by more than this. */
const WORSE_BY_PX = 0.3;

const mean = (xs: readonly number[]): number => xs.reduce((sum, x) => sum + x, 0) / xs.length;
const columnsOf = (layout: Layout): number[] => {
  const size = config.sizes[layout];
  return weekColumns(frameLayout(size.width, size.height, size.insets))!.xs;
};
const slopeOf = (xs: readonly number[], ys: readonly number[]): number => {
  const mx = mean(xs), my = mean(ys);
  return xs.reduce((sum, x, i) => sum + (x - mx) * (ys[i]! - my), 0) / xs.reduce((sum, x) => sum + (x - mx) ** 2, 0);
};
const staged = (layout: Layout): WorldFrame => {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress('/', config),
    format: { layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null, week: { xs: columnsOf(layout), y: 0, widthPx: 1 } },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
};
const seenX = (frame: WorldFrame, id: string): number => {
  const object = frame.objects.find((one) => one.id === id)!;
  const { camera } = frame;
  return camera.axisX + (camera.focalPx * (object.at.position[0] - camera.position[0])) / (camera.position[2] - object.at.position[2]);
};
const furthest = (ours: readonly number[], layout: Layout): number => Math.max(...ours.map((x, i) => Math.abs(x - PLATES_SEEN_X[layout][i]!)));

describe("the week row's pitch (fault 273)", () => {
  it.each(LAYOUTS)('%s: the share is the least squares slope of the picture\'s plates on the frame\'s columns, and a little over 1', (layout) => {
    const columns = columnsOf(layout);
    expect(columns).toHaveLength(PLATE_COUNT[layout]);
    expect(Math.abs(PLATE_SPREAD[layout] - slopeOf(columns, PLATES_SEEN_X[layout]))).toBeLessThan(SHARE_WITHIN);
    expect(PLATE_SPREAD[layout]).toBeGreaterThan(1);
    expect(PLATE_SPREAD[layout]).toBeLessThan(1.01);
  });

  it.each(LAYOUTS)('%s reference frame: each plate and its icon stand at the spread column, and no plate stands further from the picture\'s than the measure leaves', (layout) => {
    const columns = columnsOf(layout), middle = mean(columns), frame = staged(layout);
    const ours = columns.map((_, index) => seenX(frame, `now.plate.${index}`));
    ours.forEach((x, index) => {
      expect(x, `plate ${index}`).toBeCloseTo(middle + (columns[index]! - middle) * PLATE_SPREAD[layout], 6);
      expect(seenX(frame, `now.plate.${index}.icon`), `icon ${index}`).toBeCloseTo(x, 6);
    });
    expect(mean(ours)).toBeCloseTo(middle, 6);
    expect(furthest(ours, layout)).toBeLessThan(FURTHEST_PX[layout]);
    expect(furthest(ours, layout)).toBeLessThan(furthest(columns, layout) + WORSE_BY_PX);
  });

  it('iPad, where the words stood furthest from the plates: the first plate comes from 3.4 px off the picture\'s to under 1', () => {
    const columns = columnsOf('ipad'), frame = staged('ipad');
    expect(Math.abs(columns[0]! - PLATES_SEEN_X.ipad[0]!)).toBeGreaterThan(3);
    expect(Math.abs(seenX(frame, 'now.plate.0') - PLATES_SEEN_X.ipad[0]!)).toBeLessThan(1);
  });
});
