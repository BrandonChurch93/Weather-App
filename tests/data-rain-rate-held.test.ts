// A RATE OF RAIN READ FROM A FIELD IS NO MORE THAN A RATE OF RAIN CAN BE.
// FOUND Dec 19, 2026 by a sweep of stand-in replies (no call left the machine): the forecast's meta with the
// offset of its `rain` part made 1,000,000,000. On the Map's rain layer at step 2 the rate over the place,
// `map.rain_rate`, went from 0 to 39370078.740157485 inches per hour. The `rain` layer has no bounds in 12.3.
// STATED by the World Meteorological Organization's archive of extremes: the greatest rain measured in one
// minute is 31.2 mm (Unionville, Maryland, July 4, 1956), 1,872 mm per hour. The most held here is 2,500.
// Held here:
//   1. the most is named, 2,500 mm per hour;
//   2. over Denver on the showcase day at step 2, the rate as the field holds it is told as it was; with the
//      layer's offset moved up by 2,400 the rate is that much more and is told; moved up by 2,600 or by
//      1,000,000,000 it is not told (null), as with no field;
//   3. a cell counts as rain from 0.5 mm per hour to the most, both ends in.
// What this does not hold: a rate that is wrong and under the most; a rate under 0 (0 is told, as it was); how
// the Map draws the rain's picture (the world's); the radar's rain at NOW over the place (the place's own air
// answers there); a Live visit and what a browser does.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import { readMapHourAtStep } from '../src/data/fieldDoor';
import { FIELD_RAIN_MOST_MMH } from '../src/data/fields';
import { RAINY_FROM_MMH, rainyCell } from '../src/data/mapWords';

const FIELDS = join(__dirname, '..', 'data', 'showcase', 'day', 'fields');
const DAY_MS = Date.parse(loadConfig().showcase.moment);
const MM_PER_INCH = 25.4;
const DENVER = { latitude: 39.7392, longitude: -104.9903 };
const NO_VALUES = { ids: () => [], get: () => undefined };
const bytes = async (path: string): Promise<Uint8Array | null> => (existsSync(join(FIELDS, path)) ? new Uint8Array(readFileSync(join(FIELDS, path))) : null);
/** The day's files, with the offset of the forecast's `rain` part moved up by `mm`. */
const jsonMoved = (mm: number) => async (path: string): Promise<unknown> => {
  if (!existsSync(join(FIELDS, path))) return null;
  const read = JSON.parse(readFileSync(join(FIELDS, path), 'utf8')) as { layers?: { rain?: { channels: { offset: number }[] } } };
  if (mm !== 0 && path.startsWith('forecast/') && path.endsWith('meta.json')) read.layers!.rain!.channels[0]!.offset += mm;
  return read;
};
const rateAt = async (mm: number): Promise<number | null | undefined> => (await readMapHourAtStep(DAY_MS, 2, NO_VALUES, DENVER, jsonMoved(mm), bytes)).place?.rainInHr;

describe('the most a rate of rain can be', () => {
  it('is named: 2,500 mm per hour', () => {
    expect(FIELD_RAIN_MOST_MMH).toBe(2500);
  });
});

describe.skipIf(!existsSync(join(FIELDS, 'index.json')))('the rate of rain over the place at a step of the Map', () => {
  it('as the field holds it, it is told as it was: a number from 0, no more than the layer\u2019s scale holds (127 mm per hour)', async () => {
    const rate = await rateAt(0);
    expect(typeof rate).toBe('number');
    expect(rate).toBeGreaterThanOrEqual(0);
    expect(rate! * MM_PER_INCH).toBeLessThanOrEqual(127 + 1e-9);
  });
  it('an offset moved up by 2,400 mm per hour: the rate is that much more, and is told', async () => {
    const [whole, moved] = [await rateAt(0), await rateAt(2400)];
    expect(moved).toBeCloseTo(whole! + 2400 / MM_PER_INCH, 6);
  });
  it('an offset moved up by 2,600: not told (it was 102 inches per hour and more)', async () => {
    expect(await rateAt(2600)).toBeNull();
  });
  it('the find, an offset of 1,000,000,000 more: not told (it was 39,370,078 inches per hour)', async () => {
    expect(await rateAt(1e9)).toBeNull();
  });
  it('an offset moved down: 0, as it was', async () => {
    expect(await rateAt(-1e9)).toBe(0);
  });
});

describe('a cell of rain', () => {
  const cell = (rate: number | null) => (_part: number) => rate;
  it('counts from 0.5 mm per hour, as it did', () => {
    expect(RAINY_FROM_MMH).toBe(0.5);
    expect([0, 0.49, 0.5, 1, 127].map((rate) => rainyCell(cell(rate)))).toEqual([false, false, true, true, true]);
    expect(rainyCell(cell(null))).toBe(false);
  });
  it('counts up to the most, the end in, and not over it', () => {
    expect([2500, 2500.5, 1e9].map((rate) => rainyCell(cell(rate)))).toEqual([true, false, false]);
  });
});
