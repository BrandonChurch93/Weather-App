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
import { setValues } from '../src/data/load';
import { createSource } from '../src/data/source';
import { cloudSizeAt, mapHourTold } from '../src/scenes/map/hour';
import { SHOWCASE, diskSet, fromDisk } from './dataSet';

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

// THE JOIN AT NOW ON THE MADE DAY (the lead's D1742 of Dec 14, 2026). On the Humidity chart the first column is the
// station's reading and the columns after it are the place's hours. SEEN that morning on main: Seattle 96 then 82,
// New York 58 then 67, Nampa 24 then 31: steps no weather made, since the day is ours to make. Held here: no made
// place steps more than 5 points at the join, no reading at NOW moved, and past the join hour the old curve stands.
const JOIN_MOST = 5;
const NOW_READS: Record<string, number> = { 'denver-co': 71, 'nampa-id': 24, 'seattle-wa': 96, 'atlanta-ga': 79, 'new-york-ny': 58 };
const JOIN_COLUMNS = [0, 2, 3, 4, 5, 6, 7, 8];
const humidityHours = (id: string): number[] =>
  (JSON.parse(readFileSync(join(SHOWCASE, 'hourly', `${id}.json`), 'utf8')).properties.periods as { relativeHumidity: { value: number } }[]).map((p) => p.relativeHumidity.value);

describe('the made day at the join of the reading and the hours', () => {
  it('no place steps more than 5 points of humidity from NOW to the next column', async () => {
    const day = setValues(await diskSet(SHOWCASE), 'showcase');
    // The day holds places with no hours of their own as well (a neighbour's station, a far place): they draw no chart.
    const charted = day.places.filter((p) => p.values['hour[2].hum'] !== undefined);
    expect(charted.map((p) => p.id).sort()).toEqual(Object.keys(NOW_READS).sort());
    for (const place of charted) {
      const chart = JOIN_COLUMNS.map((k) => Math.round(place.values[`hour[${k}].hum`]!.raw as number));
      expect(Math.abs(chart[0]! - chart[1]!), `${place.id}: ${chart.join(' ')}`).toBeLessThanOrEqual(JOIN_MOST);
    }
  });
  it('no reading at NOW moved, and the chart starts on it', async () => {
    const day = setValues(await diskSet(SHOWCASE), 'showcase');
    for (const place of day.places.filter((p) => p.values['hour[2].hum'] !== undefined)) {
      expect(Math.round(place.values['hum.value']!.raw as number), place.id).toBe(NOW_READS[place.id]);
      expect(Math.round(place.values['hour[0].hum']!.raw as number), place.id).toBe(NOW_READS[place.id]);
    }
  });
  it('the three joined places run evenly to the old curve and keep it after', () => {
    expect(humidityHours('nampa-id').slice(0, 12)).toEqual([24, 25, 28, 32, 35, 39, 42, 45, 46, 48, 48, 48]);
    expect(humidityHours('seattle-wa').slice(0, 12)).toEqual([96, 96, 96, 96, 96, 96, 97, 97, 97, 97, 97, 97]);
    expect(humidityHours('new-york-ny').slice(0, 12)).toEqual([58, 59, 62, 66, 69, 73, 76, 78, 78, 78, 76, 72]);
    for (const id of ['nampa-id', 'seattle-wa', 'new-york-ny']) {
      const run = humidityHours(id).slice(0, 8);
      for (let k = 1; k < run.length; k += 1) expect(Math.abs(run[k]! - run[k - 1]!), `${id} hour ${k}`).toBeLessThanOrEqual(JOIN_MOST);
    }
  });
  it('Denver and Atlanta keep every hour they had', () => {
    expect(humidityHours('denver-co').slice(0, 12)).toEqual([71, 71, 70, 66, 64, 65, 67, 69, 71, 73, 74, 72]);
    expect(humidityHours('atlanta-ga').slice(0, 12)).toEqual([76, 78, 82, 84, 86, 88, 90, 92, 92, 92, 88, 86]);
  });
});
