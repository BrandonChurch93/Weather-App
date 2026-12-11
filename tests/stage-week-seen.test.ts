// THE WEEK ROW AS IT IS SEEN (the lead's order of Dec 10, 2026, 12:53 AM MT, point (a)): one function for the frame, each day's
// plate's seen middle, the row of its top face and its width in CSS px of the frame, so the frame's day words can ride their plates
// through a change of size (kit/spec/MOTION.md, Size to size: "each plate and its icon ease to the new layout's size as one whole").
// Held here: at rest each plate is seen on its day's column where the frame names its columns (O26, spread by `PLATE_SPREAD`); it
// follows the camera of the frame it is asked of and the plate of the instant; a day whose plate is gone is null; a frame with no
// week row is null.
import { describe, expect, it } from 'vitest';

import { parseAddress } from '../src/app/address';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import type { Layout } from '../src/core/config';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { PLATE_COUNT, PLATE_SPREAD } from '../src/scenes/now/settings';
import { plateDepths, weekSeen, WEEK_PLATES_PART } from '../src/scenes/plates';
import { FIRST_PLACE_AT } from '../src/scenes/settings';

const config = loadConfig();
const LAYOUTS: readonly Layout[] = ['desktop', 'ipad', 'iphone'];
/** A px: a plate at rest is seen on its column to within this. */
const WITHIN_PX = 1;
/** The first and the last column as shares of the frame's width, for a frame that names its week row's columns. */
const COLUMN_SHARES = { first: 0.12, last: 0.88 };
/** How far a plate is sunk in the test of the instant, metres. */
const SUNK_M = 0.05;

function staged(layout: Layout, route = '/now?mode=capture', more: Partial<WorldFormat> = {}): WorldFrame {
  const address = parseAddress(route, config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null, ...more };
  return stageFrame({ address, format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
}

describe('the week row as it is seen on a frame', () => {
  it.each(LAYOUTS)('at rest on %s every day has its plate, left to right, one width, under the horizon and inside the frame', (layout) => {
    const frame = staged(layout);
    const seen = weekSeen(frame);
    expect(seen).not.toBeNull();
    expect(seen).toHaveLength(PLATE_COUNT[layout]);
    const days = seen!.map((day) => day!);
    for (const [index, day] of days.entries()) {
      expect(day).not.toBeNull();
      if (index > 0) expect(day.x).toBeGreaterThan(days[index - 1].x);
      expect(day.widthPx).toBeCloseTo(days[0].widthPx, 6);
      expect(day.topY).toBeCloseTo(days[0].topY, 6);
      expect(day.topY).toBeGreaterThan(frame.camera.horizonY ?? frame.format.height / 2);
      expect(day.topY).toBeLessThan(frame.format.height);
      expect(day.x - day.widthPx / 2).toBeGreaterThan(0);
      expect(day.x + day.widthPx / 2).toBeLessThan(frame.format.width);
    }
  });

  it.each(LAYOUTS)('at rest on %s each plate is seen on its day\'s column where the frame names its columns', (layout) => {
    const width = config.sizes[layout].width;
    const count = PLATE_COUNT[layout];
    const xs = Array.from({ length: count }, (_, day) => width * (COLUMN_SHARES.first + ((COLUMN_SHARES.last - COLUMN_SHARES.first) * day) / (count - 1)));
    const seen = weekSeen(staged(layout, '/now?mode=capture', { week: { xs } } as Partial<WorldFormat>))!;
    const middle = xs.reduce((sum, x) => sum + x, 0) / count;
    for (const [day, x] of xs.entries()) expect(Math.abs(seen[day]!.x - (middle + (x - middle) * PLATE_SPREAD[layout]))).toBeLessThan(WITHIN_PX);
  });

  it('follows the camera of the frame it is asked of: twice the lens, twice the width, about the same axis and horizon', () => {
    const frame = staged('iphone');
    const seen = weekSeen(frame)!;
    const twice = weekSeen({ ...frame, camera: { ...frame.camera, focalPx: frame.camera.focalPx * 2 } })!;
    const aside = weekSeen({ ...frame, camera: { ...frame.camera, axisX: frame.camera.axisX + 40, horizonY: (frame.camera.horizonY ?? 0) + 25 } })!;
    const horizon = frame.camera.horizonY ?? frame.format.height / 2;
    for (const [day, one] of seen.entries()) {
      expect(twice[day]!.widthPx).toBeCloseTo(one!.widthPx * 2, 6);
      expect(twice[day]!.x - frame.camera.axisX).toBeCloseTo((one!.x - frame.camera.axisX) * 2, 6);
      expect(twice[day]!.topY - horizon).toBeCloseTo((one!.topY - horizon) * 2, 6);
      expect(aside[day]!.x).toBeCloseTo(one!.x + 40, 6);
      expect(aside[day]!.topY).toBeCloseTo(one!.topY + 25, 6);
      expect(aside[day]!.widthPx).toBeCloseTo(one!.widthPx, 6);
    }
  });

  it('follows the plate of the instant: a plate sunk is seen lower by its depth\'s share of the lens, and a plate gone is null', () => {
    const frame = staged('ipad');
    const seen = weekSeen(frame)!;
    const third = frame.objects.find((object) => object.part === WEEK_PLATES_PART && object.values.index === 3)!;
    const depthM = plateDepths(frame)!.plates.find((plate) => plate.id === third.id)!.depthM;
    const sunk = weekSeen({ ...frame, objects: frame.objects.map((object) => (object === third ? { ...object, at: { ...object.at, position: [object.at.position[0], object.at.position[1] - SUNK_M, object.at.position[2]] as const } } : object)) })!;
    expect(sunk[3]!.topY - seen[3]!.topY).toBeCloseTo((SUNK_M * frame.camera.focalPx) / depthM, 3);
    expect(sunk[3]!.x).toBeCloseTo(seen[3]!.x, 6);
    expect(sunk[2]).toEqual(seen[2]);
    const gone = weekSeen({ ...frame, objects: frame.objects.filter((object) => object !== third) })!;
    expect(gone[3]).toBeNull();
    expect(gone[4]).toEqual(seen[4]);
  });

  it('is null where the frame has no plate of the week row', () => {
    expect(weekSeen(staged('desktop', '/week?mode=capture'))).toBeNull();
    const frame = staged('iphone');
    expect(weekSeen({ ...frame, objects: frame.objects.filter((object) => object.part !== WEEK_PLATES_PART) })).toBeNull();
  });
});
