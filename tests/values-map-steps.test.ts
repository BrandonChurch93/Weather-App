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
  /**
   * The pictures the site ships (`src/data/shipped.ts`): `pres` and `wind` at every step, `temp` and `cloud` of the `now`
   * family, and of the showcase day `temp` and `cloud` at steps 1 to 24 and the two `rain` pictures of the rain headline.
   */
  const WIND_ALONE = /\/(pres|wind)[^/]*\.png$|\/fields\/now\/.*\/(temp|cloud)\.png$/;
  const SHIPPED = new RegExp(`${WIND_ALONE.source}|/day/fields/forecast/.*/(temp|cloud)-f(09|[12][0-9]|3[0-2])\\.png$|/day/fields/rain/(20260619-004500|20260619-014000)\\.png$`);
  /** The pictures a source asked for, by its name. */
  const asked: Record<string, string[]> = { whole: [], site: [], bare: [], first: [] };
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
  /** A site that ships no `temp` or `cloud` picture of a later step: a layer with nothing to read. */
  const bare = createSource(config, parseAddress('/map?mode=capture', config), {
    shipped: (file) => fromDisk(join(ROOT, file)),
    shippedBytes: async (file) => {
      asked.bare!.push(file);
      return WIND_ALONE.test(file) ? bytesOf(file) : null;
    },
  });
  /** The site opened on Now: the first load. */
  const first = createSource(config, parseAddress('/?mode=capture', config), {
    shipped: (file) => fromDisk(join(ROOT, file)),
    shippedBytes: async (file) => {
      asked.first!.push(file);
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
    await site.load(parseAddress('/map?mode=capture&layer=temperature&step=1', config));
    counts.onTemperature = [stepFiles('site', 'wind'), stepFiles('site', 'temp'), stepFiles('site', 'cloud')];
    await first.load(parseAddress('/?mode=capture', config));
    for (const source of [whole, site, bare]) for (const layer of LAYERS) await source.load(parseAddress(`/map?mode=capture&layer=${layer}&step=1`, config));
  });
  const at = (source: typeof whole, layer: Layer, step: number, more = ''): SourceValues => source.values(parseAddress(`/map?mode=capture&layer=${layer}&step=${step}${more}`, config), SHOWN_AT);
  const read = (values: SourceValues, id: string, field: string) => values.get(`city[${id}].${field}` as never)?.raw;
  const STEPS = [1, 4, 12, 24];

  it('6.6: no later step is read while the Map stands at NOW; the first step on a layer reads that layer\'s 24 pictures once, and no other layer\'s', () => {
    expect(counts.atNow).toEqual([0, 0, 0]);
    expect(counts.onWind).toEqual([24, 0, 0]);
    expect(counts.onWindAgain).toEqual([24, 0, 0]);
    expect(counts.onTemperature).toEqual([24, 24, 0]);
  });

  it('the first load, on Now, asks for no picture of a later step and no rain picture: what it fetches does not grow with what the Map ships', () => {
    expect(asked.first!.length).toBeGreaterThan(0);
    expect(asked.first!.filter((file) => /\/fields\/forecast\/.*-f(09|[12][0-9]|3[0-2])\.png$/.test(file) && !/\/pres-/.test(file))).toEqual([]);
    expect(asked.first!.filter((file) => /\/fields\/rain\//.test(file))).toEqual([]);
  });

  it('the Map on its rain layer reads the two rain pictures the site ships, once, and says the rain headline when no warning is in view (3.11)', async () => {
    const address = parseAddress('/map?mode=capture&layer=rain', config);
    await site.load(address);
    await site.load(address);
    expect(asked.site!.filter((file) => /\/fields\/rain\//.test(file)).map((file) => file.split('/').pop())).toEqual(['20260619-014000.png', '20260619-004500.png']);
    const seen = site.values(address, SHOWN_AT, { layout: 'iphone', west: -110, south: 31, east: -99, north: 45 });
    expect([seen.get('map.headline')?.text, seen.get('map.line')?.text]).toEqual(['Rain over the Front Range.', 'Moving east at 18 mph. Rain ends in Denver by 10 PM.']);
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

  it('a site with no temperature or cloud picture of a later step: no value at a later step, never the value of now', () => {
    for (const step of STEPS) {
      for (const layer of ['temperature', 'cloud', 'rain'] as const) {
        const values = at(bare, layer, step);
        for (const field of ['temp', 'cloud', 'sky', 'condition']) expect(read(values, 'denver-co', field), `${layer} ${field} at step ${step}`).toBeUndefined();
        expect(values.get('city[denver-co].name' as never)?.text).toBe('Denver');
      }
    }
    expect(at(bare, 'temperature', 0).get('city[denver-co].temp' as never)?.text).toBe('64°');
  });

  it('temperature and cloud, as the site ships them: they follow the step, and the rain layer\'s chip shows the temperature of the step', () => {
    for (const source of [site, whole]) expect(at(source, 'rain', 4).get('city[denver-co].temp' as never)?.text).toBe('59°');
    const rows = STEPS.map((step) => {
      const values = at(site, 'temperature', step);
      return [read(values, 'denver-co', 'temp'), read(values, 'atlanta-ga', 'temp'), read(values, 'denver-co', 'cloud'), read(values, 'atlanta-ga', 'cloud')];
    });
    // Q34: Atlanta's chip is Atlanta's own HOURLY at the step. Its numbers are read here from the day's own file,
    // not typed, so the next head of the fields does not break them: the hour of the step is the hour after the
    // instant plus the step.
    const hourly = JSON.parse(readFileSync(join(__dirname, '..', 'data/showcase/day/hourly/atlanta-ga.json'), 'utf8')) as { properties: { periods: { startTime: string; temperature: number }[] } };
    const HOUR = 60 * 60 * 1000;
    const atlanta = STEPS.map((step) => hourly.properties.periods.find((period) => Date.parse(period.startTime) === Math.ceil(SHOWN_AT / HOUR) * HOUR + step * HOUR)?.temperature);
    expect(atlanta.every((value) => typeof value === 'number')).toBe(true);
    expect(rows.map((row) => row[1])).toEqual(atlanta);
    expect(rows.map((row) => [row[0], row[2], row[3]])).toEqual([
      [61, 45, 86],
      [59, 5, 56],
      [64, 5, 40],
      [78, 5, 40],
    ]);
    expect(at(site, 'cloud', 4).get('city[denver-co].sky' as never)?.text).toBe(at(site, 'cloud', 4).get('city[denver-co].sky' as never)?.spoken);
    for (const step of STEPS) for (const id of ['denver-co', 'atlanta-ga', 'omaha-ne']) expect([read(at(site, 'temperature', step), id, 'temp'), read(at(site, 'cloud', step), id, 'cloud')]).toEqual([read(at(whole, 'temperature', step), id, 'temp'), read(at(whole, 'cloud', step), id, 'cloud')]);
  });

  it('a kind\'s set holds no forecast family: at a step its city shows its own hours (it showed no value before Dec 12, 2026)', async () => {
    const address = parseAddress('/map?mode=capture&kind=thunderstorm&layer=wind&step=4', config);
    await site.load(address);
    const values = site.values(address, SHOWN_AT);
    const id = String(values.get('place.id' as never)?.raw ?? 'denver-co');
    // RESTATED: was `toBeUndefined()`. The chip is the place's own hour of the step (tests/kind-country.test.ts).
    expect(read(values, id, 'wind')).toBe(9);
    expect(values.get(`city[${id}].wind` as never)?.text).toBe('9 mph');
    expect(Math.round(Number(values.get('hour[5].wind' as never)?.raw))).toBe(9);
  });

  it('the time bar\'s labels (7.3): `bar[k].label` for the 25 steps, in the hours of the place in view with no zone letters', () => {
    const values = whole.values(parseAddress('/map?mode=capture', config), SHOWN_AT);
    const label = (k: number) => values.get(`bar[${k}].label` as never);
    // The kit's own test: at 7:42 PM the labels read NOW, 11 PM, 2 AM and so on to 8 PM.
    expect([0, 3, 6, 9, 12, 15, 18, 21, 24].map((k) => label(k)?.text)).toEqual(['NOW', '11 PM', '2 AM', '5 AM', '8 AM', '11 AM', '2 PM', '5 PM', '8 PM']);
    expect([0, 6, 12, 18, 24].map((k) => label(k)?.text)).toEqual(['NOW', '2 AM', '8 AM', '2 PM', '8 PM']);
    // Step 0 stands for the whole hour nearest the instant (8 PM at 7:42 PM); step k is k hours on.
    expect(label(0)?.raw).toBe(Date.parse('2026-06-19T02:00:00Z'));
    expect(label(1)?.text).toBe('9 PM');
    for (let k = 1; k <= 24; k += 1) expect(label(k)?.raw).toBe(Date.parse('2026-06-19T02:00:00Z') + k * 3600000);
    expect(label(25)).toBeUndefined();
    // The bar is in the hours of the place in view (SCREENS R26): with New York in view it reads New York's, 10 PM being the whole hour nearest 9:42 PM.
    const newYork = whole.values(parseAddress('/map?mode=capture&place=new-york-ny', config), SHOWN_AT);
    expect(newYork.get('place.name')?.text).toBe('New York');
    expect([0, 1, 3, 24].map((k) => newYork.get(`bar[${k}].label` as never)?.text)).toEqual(['NOW', '11 PM', '1 AM', '10 PM']);
    expect(newYork.get('bar[0].label' as never)?.raw).toBe(Date.parse('2026-06-19T02:00:00Z'));
    // Denver in view, as before.
    expect([0, 3, 6].map((k) => whole.values(parseAddress('/map?mode=capture&place=denver-co', config), SHOWN_AT).get(`bar[${k}].label` as never)?.text)).toEqual(['NOW', '11 PM', '2 AM']);
    // The step in view does not move the labels.
    expect(whole.values(parseAddress('/map?mode=capture&layer=wind&step=7', config), SHOWN_AT).get('bar[3].label' as never)?.text).toBe('11 PM');
  });

  it('`updated(\'storm\')` in showcase mode: nothing while the block is fresh; forced by `state=stale`, the block\'s own time with zone letters', () => {
    const storm = whole.values(parseAddress('/storm?mode=capture&storm=kffc-sv-0142', config), SHOWN_AT);
    expect(storm.get('storm.event')?.text).toBe('SEVERE THUNDERSTORM WARNING');
    expect(storm.updated?.('storm')).toBeUndefined();
    expect(storm.state).toBeNull();
    const forced = whole.values(parseAddress('/storm?mode=capture&storm=kffc-sv-0142&state=stale', config), SHOWN_AT);
    expect(forced.state).toBe('stale');
    expect(forced.updated?.('storm')).toEqual({ text: '9:36 PM EDT', spoken: forced.updated?.('storm')?.spoken, raw: Date.parse('2026-06-19T01:36:00Z') });
    expect(forced.updated?.('storm')?.spoken ?? '').toContain('9:36');
    expect(whole.values(parseAddress('/warning?mode=capture&storm=kffc-sv-0142&state=stale', config), SHOWN_AT).updated?.('storm')?.text).toBe('9:36 PM EDT');
    // The Map's stamp off the rain layer (line 1301): the showcase field is of 8 PM, the nearest whole hour to 7:42 PM.
    for (const layer of ['temperature', 'wind', 'cloud', 'rain']) expect(whole.values(parseAddress(`/map?mode=capture&layer=${layer}`, config), SHOWN_AT).updated?.('field'), layer).toBeUndefined();
    // Off Storm and Warning the forced state says nothing of the storm.
    expect(whole.values(parseAddress('/map?mode=capture&state=stale', config), SHOWN_AT).updated?.('storm')).toBeUndefined();
  });

  it('the per city note, `city.condition`, by the layer (DATA 3.8, line 244): the condition words, "Feels like", "Gusts", the sky word; a city under a warning on Rain says its storm', () => {
    const note = (address: string, id: string) => whole.values(parseAddress(address, config), SHOWN_AT).get(`city[${id}].condition` as never);
    // Rain: the place's condition words; Atlanta is the storm place of the day's one warning.
    expect(note('/map?mode=capture&layer=rain', 'denver-co')?.text).toBe('Light rain');
    expect(note('/map?mode=capture&layer=rain', 'atlanta-ga')).toMatchObject({ text: 'Thunderstorms until 11 PM EDT', short: 'Thunderstorms' });
    expect(note('/map?mode=capture&layer=rain', 'phoenix-az')).toBeUndefined();
    // Temperature: "Feels like" and the place's own value, at NOW alone.
    expect(note('/map?mode=capture&layer=temperature', 'denver-co')?.text).toBe('Feels like 62°');
    expect(note('/map?mode=capture&layer=temperature', 'atlanta-ga')?.text).toBe(`Feels like ${whole.values(parseAddress('/?mode=capture&place=atlanta-ga', config), SHOWN_AT).get('now.feels')?.text}`);
    expect(note('/map?mode=capture&layer=temperature', 'phoenix-az')).toBeUndefined();
    // Wind: "Gusts" and the gust the chip shows; the storm's city carries the warning's own gust.
    expect(note('/map?mode=capture&layer=wind', 'denver-co')?.text).toBe('Gusts 17');
    expect(note('/map?mode=capture&layer=wind', 'atlanta-ga')?.text).toBe('Gusts 70');
    // Cloud: the sky word.
    expect(note('/map?mode=capture&layer=cloud', 'denver-co')?.text).toBe(whole.values(parseAddress('/map?mode=capture&layer=cloud', config), SHOWN_AT).get('city[denver-co].sky' as never)?.text);
    expect(note('/map?mode=capture&layer=cloud', 'denver-co')?.text).toMatch(/^[A-Z][a-z ]+$/);
    // At a step off NOW (SCREENS section 4: "each chip shows its forecast value for that step or no value"): no
    // "Feels like", no storm word; the gust and the sky word are the step's own.
    expect(note('/map?mode=capture&layer=temperature&step=3', 'denver-co')).toBeUndefined();
    // Restated Dec 11, 2026 (the note at a step, src/data/load.ts): was `toBeUndefined()`. On the rain layer a place of
    // the set now keeps the words of its own forecast for the step's hour; the warning's words ("until 11 PM EDT") are NOW's alone.
    expect(note('/map?mode=capture&layer=rain&step=3', 'atlanta-ga')?.text).toBe(whole.values(parseAddress('/map?mode=capture&layer=rain&step=3', config), SHOWN_AT).of('atlanta-ga')?.get('hour[4].icon' as never)?.short);
    expect(note('/map?mode=capture&layer=rain&step=3', 'atlanta-ga')?.text).not.toMatch(/until/);
    const windy = whole.values(parseAddress('/map?mode=capture&layer=wind&step=3', config), SHOWN_AT);
    const gust = windy.get('city[atlanta-ga].gust' as never);
    expect(windy.get('city[atlanta-ga].condition' as never)?.text).toBe(gust === undefined ? undefined : `Gusts ${gust.short}`);
    const cloudy = whole.values(parseAddress('/map?mode=capture&layer=cloud&step=3', config), SHOWN_AT);
    expect(cloudy.get('city[denver-co].condition' as never)?.text).toBe(cloudy.get('city[denver-co].sky' as never)?.text);
  });

  it('the step is read on the Map alone: Now at ?step=4 reads as Now', () => {
    const now = whole.values(parseAddress('/?mode=capture', config), SHOWN_AT);
    const stepped = whole.values(parseAddress('/?mode=capture&step=4', config), SHOWN_AT);
    expect(stepped.get('now.temp')?.text).toBe(now.get('now.temp')?.text);
    expect(stepped.get('city[denver-co].wind' as never)?.raw).toBe(now.get('city[denver-co].wind' as never)?.raw);
  });
});
