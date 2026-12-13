// THE FALL UNDER A LIGHT SNOW (the lead's D1280, item 3; Dec 13, 2026). On the Map's Rain layer the stage draws what falls
// over the place by one number the data tells, `map.rain_rate` (src/data/source.ts), and leaves the fall out at 0
// (src/scenes/map/hour.ts, `fallsAt`). Away from NOW that number was read from the model picture alone, whose step is
// 0.5 mm an hour: on the recorded night, Denver, SAT 10 PM, the place's own hour says "Light Snow" and the grid holds
// 2.032 mm for the 6 hours, yet the picture reads 0, so the chip said "Light snow" over a cloud with nothing falling.
// Where the picture reads 0 and the hour's own forecast names a fall, the rate is the grid's amount for that hour.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { cloudSizeAt, hourRains, mapHourTold } from '../src/scenes/map/hour';
import { SHOWCASE, fromDisk } from './dataSet';

const ROOT = join(__dirname, '..');
const config = loadConfig();
const json = (file: string) => fromDisk(join(ROOT, file));
const bytes = async (file: string) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
const NIGHT = '20261206T0001Z';
const NIGHT_MS = Date.parse('2026-12-06T00:01:00Z');
const MM_PER_INCH = 25.4;

describe.skipIf(!existsSync(join(ROOT, 'data', 'recorded', NIGHT, 'manifest.json')))('the recorded night, Rain layer: what falls over the place by the hour', () => {
  const at = (step: number, place = '') => parseAddress(`/map?recorded=${NIGHT}&layer=rain${step ? `&step=${step}` : ''}${place ? `&place=${place}` : ''}`, config);
  const source = createSource(config, at(0), { sameOrigin: json, sameOriginBytes: bytes });
  const read = async (step: number, place = '') => {
    await source.load(at(step, place));
    return source.values(at(step, place), NIGHT_MS);
  };
  const rows: { step: number; words: string; fall: unknown; rate: unknown }[] = [];
  beforeAll(async () => {
    for (let step = 1; step <= 8; step += 1) {
      const values = await read(step);
      rows.push({ step, words: values.get(`hour[${step + 1}].icon` as never)?.short ?? '', fall: values.get(`hour[${step + 1}].fall` as never)?.raw, rate: values.get('map.rain_rate')?.raw });
    }
    if (process.env.SEAM_TABLE) for (const row of rows) console.log(`NIGHT step ${row.step}: "${row.words}", hour's fall ${row.fall}, map.rain_rate ${row.rate}`);
  }, 120000);

  it('Denver, SAT 10 PM (step 5): the hour says Light snow, and a rate over 0 is told, the grid\'s 2.032 mm in 6 hours', () => {
    const row = rows[4]!;
    expect(row.step).toBe(5);
    expect(row.words).toBe('Light snow');
    expect(row.fall as number).toBeCloseTo(2.032 / 6 / MM_PER_INCH, 6);
    expect(row.rate as number).toBeCloseTo(2.032 / 6 / MM_PER_INCH, 6);
  });
  it('so the stage has a fall and a cloud of half a cover at least there', async () => {
    const hour = mapHourTold(await read(5));
    expect(hourRains(hour)).toBe(true);
    expect(cloudSizeAt(hour)).not.toBeNull();
  });
  it('every hour of the night whose words name a snow is told a rate over 0: the picture\'s, or the hour\'s fall where the picture reads 0 or holds no word', () => {
    const snows = rows.filter((row) => /snow/i.test(row.words));
    expect(snows.length).toBeGreaterThanOrEqual(8);
    for (const row of snows) expect(row.rate as number, `step ${row.step}: "${row.words}"`).toBeGreaterThan(0);
  });
  it('step 8, past the last picture held: the rate is the hour\'s fall (the lead\'s D1318, item 1)', () => {
    expect(rows[7]!.rate).toBe(rows[7]!.fall);
    expect(rows[7]!.fall as number).toBeGreaterThan(0);
  });
  it('a place whose hour names no fall stays at 0 where the picture reads 0: no hour\'s fall is told and the rate is 0', async () => {
    let dry = 0;
    for (const place of ['seattle-wa', 'atlanta-ga', 'new-york-ny', 'nampa-id']) {
      // Step 9 is past the last picture held: nothing is told for a dry hour there, and no rate is made up.
      for (const step of [2, 5, 9]) {
        const values = await read(step, place);
        const words = values.get(`hour[${step + 1}].icon` as never)?.short ?? '';
        if (/rain|shower|storm|drizzle|snow|sleet|hail|mix/i.test(words)) continue;
        dry += 1;
        expect(values.get(`hour[${step + 1}].fall` as never), `${place} step ${step}: "${words}"`).toBeUndefined();
        const rate = values.get('map.rain_rate')?.raw;
        if (rate !== undefined) expect(rate, `${place} step ${step}: "${words}"`).toBe(0);
      }
    }
    expect(dry).toBeGreaterThan(0);
  }, 120000);
});

describe.skipIf(!existsSync(join(SHOWCASE, 'manifest.json')))('the made day, Rain layer: the rate is the picture\'s at every step, as before', () => {
  const at = (step: number) => parseAddress(`/map?mode=capture&layer=rain${step ? `&step=${step}` : ''}`, config);
  const SHOWN_AT = Date.parse(config.showcase.moment);
  it('at each of the 24 steps past NOW either the picture\'s rate is over 0 or no fall is told for the hour', async () => {
    const source = createSource(config, at(0), { shipped: json, shippedBytes: bytes });
    let wet = 0, dry = 0;
    for (let step = 1; step <= 24; step += 1) {
      await source.load(at(step));
      const values = source.values(at(step), SHOWN_AT);
      const rate = values.get('map.rain_rate')?.raw, fall = values.get(`hour[${step + 1}].fall` as never)?.raw;
      if (process.env.SEAM_TABLE) console.log(`MADE step ${step}: hour's fall ${fall}, map.rain_rate ${rate}`);
      expect(typeof rate, `step ${step}`).toBe('number');
      // The mend speaks only where the rate read is 0 and a fall is told: on the made day that is nowhere.
      if (fall !== undefined) { wet += 1; expect(rate as number, `step ${step}`).not.toBe(fall); expect(rate as number, `step ${step}`).toBeGreaterThan(0); } else dry += 1;
    }
    expect(wet + dry).toBe(24);
  }, 120000);
});
