// THE CHIP AND THE SKY OVER IT (row 555, Dec 13, 2026). On the Rain layer of the made day the current place's chip reads
// the hour's own words ("Light rain", "Partly cloudy", "Clear": src/data/load.ts, the per city note), and the stage draws
// a cloud and a rain over the same place by two numbers the data tells (`map.cloud_share`, `map.rain_rate`: src/data/
// source.ts, read from the forecast's pictures at a step). The words come from the place's hours and the numbers from the
// pictures, so the two could part: at 9 PM the chip read "Partly cloudy" under a rain, and at 10 PM "Clear" under a cloud.
// Held here, hour by hour: no rain is told where the words hold none, and no cloud is staged where the words are "Clear".
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { cloudSizeAt, mapHourTold } from '../src/scenes/map/hour';
import { SHOWCASE, fromDisk } from './dataSet';

const ROOT = join(__dirname, '..');
const config = loadConfig();
const SHOWN_AT = Date.parse(config.showcase.moment);
const WET = /rain|shower|storm|drizzle|snow|sleet|hail|mix/i;
const BARE = /^(Clear|Sunny)$/;

describe.skipIf(!existsSync(join(SHOWCASE, 'manifest.json')))('the made day, Rain layer: the chip\'s words and the sky staged over the place', () => {
  const at = (step: number) => parseAddress(`/map?mode=capture&layer=rain${step ? `&step=${step}` : ''}`, config);
  const source = createSource(config, at(0), {
    shipped: (file) => fromDisk(join(ROOT, file)),
    shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null),
  });
  const rows: { step: number; note: string; share: unknown; rate: unknown; cloud: number | null }[] = [];
  beforeAll(async () => {
    for (let step = 0; step <= 24; step += 1) {
      await source.load(at(step));
      const values = source.values(at(step), SHOWN_AT);
      const note = values.get('city[denver-co].condition' as never)?.text ?? '';
      rows.push({ step, note, share: values.get('map.cloud_share')?.raw, rate: values.get('map.rain_rate')?.raw, cloud: cloudSizeAt(mapHourTold(values)) });
    }
    if (process.env.SEAM_TABLE) for (const row of rows) console.log(`CHIP step ${row.step}: "${row.note}", share ${row.share}, rate ${row.rate}, cloud ${row.cloud}`);
  }, 60000);

  it('every step has its words and its two numbers', () => {
    expect(rows).toHaveLength(25);
    for (const row of rows) {
      expect(row.note, `step ${row.step}`).not.toBe('');
      expect(typeof row.share, `step ${row.step}`).toBe('number');
      expect(typeof row.rate, `step ${row.step}`).toBe('number');
    }
  });

  it('NOW rains and says so: the day\'s own opening', () => {
    expect(rows[0]!.note).toMatch(WET);
    expect(rows[0]!.rate as number).toBeGreaterThan(0);
  });

  it('no rain is told at an hour whose words hold none, and rain is told at an hour whose words hold it', () => {
    for (const row of rows) {
      if (WET.test(row.note)) expect(row.rate as number, `step ${row.step}: "${row.note}"`).toBeGreaterThan(0);
      else expect(row.rate, `step ${row.step}: "${row.note}"`).toBe(0);
    }
  });

  it('no cloud is staged at an hour whose words are "Clear" or "Sunny"', () => {
    const bare = rows.filter((row) => BARE.test(row.note));
    expect(bare.length).toBeGreaterThan(0);
    for (const row of bare) expect(row.cloud, `step ${row.step}: "${row.note}", share ${row.share}`).toBeNull();
  });
});
