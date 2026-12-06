// The Map's chips at a step other than 0 (kit/spec/DATA.md 7.6: "At a step other than 0 every chip shows the field's
// value"; kit/spec/SCREENS.md section 4: "each chip shows its forecast value for that step or no value"). Q17 of
// kit/REQUESTS.md: the source gave a city no value by the step, so every chip fell back to its name alone.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource, type SourceValues } from '../src/data/source';
import { SHOWCASE, fromDisk } from './dataSet';

type Layer = 'rain' | 'temperature' | 'wind' | 'cloud';

describe.skipIf(!existsSync(join(SHOWCASE, 'manifest.json')))('the Map\'s chips at the steps after NOW, from the fields (DATA 7.6, Q17)', () => {
  const config = loadConfig();
  const ROOT = join(__dirname, '..');
  const SHOWN_AT = Date.parse('2026-06-19T01:42:00Z');
  const bytesOf = async (file: string) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
  /** The pictures the site ships (`src/data/shipped.ts`): `pres` and `wind` at every step, `temp` and `cloud` of the `now` family alone. */
  const SHIPPED = /\/(pres|wind)[^/]*\.png$|\/fields\/now\/.*\/(temp|cloud)\.png$/;
  /** The pictures a source asked for, by its name. */
  const asked: Record<string, string[]> = { whole: [], site: [] };
  const whole = createSource(config, parseAddress('/map?mode=capture', config), {
    shipped: (file) => fromDisk(join(ROOT, file)),
    shippedBytes: async (file) => {
      asked.whole!.push(file);
      return bytesOf(file);
    },
  });
  const site = createSource(config, parseAddress('/map?mode=capture', config), {
    shipped: (file) => fromDisk(join(ROOT, file)),
    shippedBytes: async (file) => {
      asked.site!.push(file);
      return SHIPPED.test(file) ? bytesOf(file) : null;
    },
  });
  const stepFiles = (name: string, layer: string): number => asked[name]!.filter((file) => file.includes('/fields/forecast/') && new RegExp(`/${layer}-f(09|[12][0-9]|3[0-2])\\.png$`).test(file)).length;
  const LAYERS = ['rain', 'temperature', 'wind', 'cloud'] as const;
  /** What the site asked for before the Map left step 0, and after one step on the wind layer. */
  const counts: Record<string, number[]> = {};
  beforeAll(async () => {
    await site.load(parseAddress('/map?mode=capture&layer=wind', config));
    counts.atNow = [stepFiles('site', 'wind'), stepFiles('site', 'temp'), stepFiles('site', 'cloud')];
    await site.load(parseAddress('/map?mode=capture&layer=wind&step=4', config));
    counts.onWind = [stepFiles('site', 'wind'), stepFiles('site', 'temp'), stepFiles('site', 'cloud')];
    await site.load(parseAddress('/map?mode=capture&layer=wind&step=12', config));
    counts.onWindAgain = [stepFiles('site', 'wind'), stepFiles('site', 'temp'), stepFiles('site', 'cloud')];
    for (const source of [whole, site]) for (const layer of LAYERS) await source.load(parseAddress(`/map?mode=capture&layer=${layer}&step=1`, config));
  });
  const at = (source: typeof whole, layer: Layer, step: number, more = ''): SourceValues => source.values(parseAddress(`/map?mode=capture&layer=${layer}&step=${step}${more}`, config), SHOWN_AT);
  const read = (values: SourceValues, id: string, field: string) => values.get(`city[${id}].${field}` as never)?.raw;
  const STEPS = [1, 4, 12, 24];

  it('6.6: no later step is read while the Map stands at NOW; the first step on a layer reads that layer\'s 24 pictures once, and no other layer\'s', () => {
    expect(counts.atNow).toEqual([0, 0, 0]);
    expect(counts.onWind).toEqual([24, 0, 0]);
    expect(counts.onWindAgain).toEqual([24, 0, 0]);
  });

  it('wind, as the site ships it: Denver and Atlanta read the field at steps 1, 4, 12 and 24', () => {
    const rows = STEPS.map((step) => {
      const values = at(site, 'wind', step);
      return [read(values, 'denver-co', 'wind'), read(values, 'denver-co', 'gust'), read(values, 'atlanta-ga', 'wind'), read(values, 'atlanta-ga', 'gust')];
    });
    expect(rows).toEqual([
      [8, 13, 17, 67],
      [5, 10, 15, 56],
      [6, 11, 14, 53],
      [6, 11, 18, 70],
    ]);
    // What a chip writes: the number and its unit, as at step 0.
    expect(at(site, 'wind', 4).get('city[atlanta-ga].wind' as never)?.text).toBe('15 mph');
    expect(at(site, 'wind', 4).get('city[atlanta-ga].wind' as never)?.short).toBe('15');
  });

  it('every city that has a wind at step 0 has one at every step: no chip of the wind layer falls back to its name alone', () => {
    const now = at(site, 'wind', 0);
    const cities = now.ids('city');
    expect(cities.length).toBeGreaterThanOrEqual(11);
    for (let step = 1; step <= 24; step += 1) {
      const values = at(site, 'wind', step);
      for (const id of cities) if (read(now, id, 'wind') !== undefined) expect(read(values, id, 'wind'), `${id} at step ${step}`).toBeTypeOf('number');
    }
  });

  it('a saved place shows the field at a step, not its own reading of now (7.6); at step 0 it keeps its own (D8)', () => {
    const now = at(site, 'wind', 0);
    expect(now.get('city[denver-co].wind' as never)?.raw).toBe(now.get('wind.speed')?.raw);
    const later = at(site, 'wind', 4);
    expect(read(later, 'denver-co', 'wind')).toBe(5);
    // The name and the point of a city are of no hour: they hold at every step.
    expect(later.get('city[denver-co].name' as never)?.text).toBe('Denver');
    expect(read(later, 'omaha-ne', 'lat')).toBe(41.2627);
    // A warning's gust is of now: Atlanta's 70 mph of step 0 is the warning's, at step 4 the field's 56.
    expect(read(now, 'atlanta-ga', 'gust')).toBe(70);
    expect(read(later, 'atlanta-ga', 'gust')).toBe(56);
  });

  it('temperature and cloud, as the site ships them (step 0 alone): no value at a later step, never the value of now', () => {
    for (const step of STEPS) {
      for (const layer of ['temperature', 'cloud', 'rain'] as const) {
        const values = at(site, layer, step);
        for (const field of ['temp', 'cloud', 'sky', 'condition']) expect(read(values, 'denver-co', field), `${layer} ${field} at step ${step}`).toBeUndefined();
        expect(values.get('city[denver-co].name' as never)?.text).toBe('Denver');
      }
    }
    expect(at(site, 'temperature', 0).get('city[denver-co].temp' as never)?.text).toBe('64°');
  });

  it('with the day\'s whole forecast family to read, temperature and cloud follow the step too', () => {
    expect(at(whole, 'rain', 4).get('city[denver-co].temp' as never)?.text).toBe('59°');
    const rows = STEPS.map((step) => {
      const values = at(whole, 'temperature', step);
      return [read(values, 'denver-co', 'temp'), read(values, 'atlanta-ga', 'temp'), read(values, 'denver-co', 'cloud'), read(values, 'atlanta-ga', 'cloud')];
    });
    expect(rows).toEqual([
      // Q34: Atlanta's chip is Atlanta's own HOURLY at the step (76, 73, 79, 79); before, the field's own curve gave 77, 72, 71.
      [61, 76, 45, 86],
      [59, 73, 5, 56],
      [64, 79, 5, 40],
      [78, 79, 5, 40],
    ]);
    expect(at(whole, 'cloud', 4).get('city[denver-co].sky' as never)?.text).toBe(at(whole, 'cloud', 4).get('city[denver-co].sky' as never)?.spoken);
  });

  it('a kind\'s set holds no forecast family: at a step its city keeps its name and shows no value', async () => {
    const address = parseAddress('/map?mode=capture&kind=thunderstorm&layer=wind&step=4', config);
    await site.load(address);
    const values = site.values(address, SHOWN_AT);
    const id = String(values.get('place.id' as never)?.raw ?? 'denver-co');
    expect(read(values, id, 'wind')).toBeUndefined();
  });

  it('the step is read on the Map alone: Now at ?step=4 reads as Now', () => {
    const now = whole.values(parseAddress('/?mode=capture', config), SHOWN_AT);
    const stepped = whole.values(parseAddress('/?mode=capture&step=4', config), SHOWN_AT);
    expect(stepped.get('now.temp')?.text).toBe(now.get('now.temp')?.text);
    expect(stepped.get('city[denver-co].wind' as never)?.raw).toBe(now.get('city[denver-co].wind' as never)?.raw);
  });
});
