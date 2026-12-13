// TODAY'S HIGH IN THE EVENING (fault row 525; src/data/values.ts, `entryIn`; kit/spec/DATA.md 3.4). SEEN on Live pages
// Dec 12, 2026, 10:44 PM MT: Minneapolis and Anchorage showed "Feels like" with no "High" and "Low" on Now, and one
// temperature in the week's TODAY row. COUNTED the same night at 30 places, 10:58 PM MT: at 15 the grid's entry of the
// day's high began at 2 PM to 5 PM (the office had sent its grid again), so none covered local noon, and the forecast's
// daytime period of the day had ended. Held here: the day's entry is the first that reaches past local noon and begins
// on the local date; the night's is the first that reaches past its 5 AM and begins before the noon after. An entry of
// another day or night is never taken: with none, the forecast's period, then nothing (3.4, "then hide").
// tests/fixtures/grid-sent-again/ holds the replies of such an evening as sent (Los Angeles, Dec 12, 2026, 9:59 PM PST).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource, type SourceValues } from '../src/data/source';

const ROOT = join(__dirname, '..');
const config = loadConfig();
const json = async (file: string): Promise<unknown> => (existsSync(join(ROOT, file)) ? JSON.parse(readFileSync(join(ROOT, file), 'utf8')) : null);
const bytes = async (file: string): Promise<Uint8Array | null> => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
// The sunny set: Denver, June 18, 2026, 1 PM local (19:00Z); local noon is 18:00Z and the date ends at 06:00Z of June 19.
const SET = 'data/showcase/kinds/sunny/';
interface Entry { validTime: string; value: number }
interface GridReply { properties: { updateTime: string; maxTemperature: { values: Entry[] }; minTemperature: { values: Entry[] } } }
interface ForecastReply { properties: { periods: { isDaytime: boolean; startTime: string }[] } }

/**
 * The sunny set with the grid's highs replaced by `highs` (null: as shipped), and, with `evening`, the forecast as it
 * stands in the evening: no daytime period dated today.
 */
async function valuesWith(highs: readonly Entry[] | null, evening = true, lows: readonly Entry[] | null = null): Promise<SourceValues> {
  const shipped = async (file: string): Promise<unknown> => {
    const reply = await json(file);
    if (reply !== null && highs !== null && file === `${SET}grid/denver-co.json`) (reply as GridReply).properties.maxTemperature.values = [...highs];
    if (reply !== null && lows !== null && file === `${SET}grid/denver-co.json`) (reply as GridReply).properties.minTemperature.values = [...lows];
    if (reply !== null && evening && file === `${SET}forecast/denver-co.json`) {
      const forecast = reply as ForecastReply;
      forecast.properties.periods = forecast.properties.periods.filter((p) => !(p.isDaytime && p.startTime.startsWith('2026-06-18')));
    }
    return reply;
  };
  const at = parseAddress('/?mode=capture&kind=sunny', config);
  const source = createSource(config, at, { shipped, shippedBytes: bytes });
  await source.load(at);
  return source.values(at, Date.parse(config.showcase.moment));
}
const TOMORROW: Entry = { validTime: '2026-06-19T13:00:00+00:00/PT13H', value: 30 };

describe.skipIf(!existsSync(join(ROOT, SET, 'manifest.json')))('today\'s high in the evening', () => {
  it('the set as shipped: the entry covering noon, as before', async () => {
    const [asShipped, evening] = await Promise.all([valuesWith(null, false), valuesWith(null)]);
    expect(asShipped.get('day[0].high')?.text).toBe('84°');
    expect(evening.get('day[0].high')?.text).toBe('84°');
    expect(evening.get('day[0].low')?.text).toBe(asShipped.get('day[0].low')?.text);
  });

  it('the grid sent again at 3 PM, its entry of today from 3 PM to 8 PM: that entry is today\'s high', async () => {
    const values = await valuesWith([{ validTime: '2026-06-18T21:00:00+00:00/PT5H', value: 28.89 }, TOMORROW]);
    expect(values.get('day[0].high')?.text).toBe('84°');
    expect(values.get('day[1].high')?.text).toBe((await valuesWith(null)).get('day[1].high')?.text);
  });

  it('an entry covering noon and a later one of the same day: the one covering noon', async () => {
    const values = await valuesWith([{ validTime: '2026-06-18T13:00:00+00:00/PT9H', value: 28.89 }, { validTime: '2026-06-18T22:00:00+00:00/PT4H', value: 20 }, TOMORROW]);
    expect(values.get('day[0].high')?.text).toBe('84°');
  });

  it('an entry that begins in the evening of the date, 7 PM to 8 PM: still the day\'s', async () => {
    const values = await valuesWith([{ validTime: '2026-06-19T01:00:00+00:00/PT1H', value: 28.89 }, TOMORROW]);
    expect(values.get('day[0].high')?.text).toBe('84°');
  });

  it.each([
    ['an entry that ended at noon', [{ validTime: '2026-06-18T13:00:00+00:00/PT5H', value: 35 }, TOMORROW]],
    ['an entry that begins at the midnight ending the date', [{ validTime: '2026-06-19T06:00:00+00:00/PT2H', value: 35 }, TOMORROW]],
    ['yesterday\'s entry and tomorrow\'s', [{ validTime: '2026-06-17T13:00:00+00:00/PT13H', value: 35 }, TOMORROW]],
    ['tomorrow\'s entry alone', [TOMORROW]],
    ['no entry', []],
  ] as const)('%s is not today\'s: no high (3.4, "then hide"), and the low stands', async (_name, highs) => {
    const [values, asShipped] = await Promise.all([valuesWith(highs), valuesWith(null)]);
    expect(values.get('day[0].high')).toBeUndefined();
    expect(values.get('day[0].low')?.text).toBe(asShipped.get('day[0].low')?.text);
  });

  it('a temperature now over the forecast high still wins (trap 1 of 11.3)', async () => {
    // 20 C is 68 degrees, under the set's temperature now.
    const values = await valuesWith([{ validTime: '2026-06-18T21:00:00+00:00/PT5H', value: 20 }, TOMORROW]);
    const now = values.get('now.temp')?.raw as number;
    expect(now).toBeGreaterThan(68);
    expect(values.get('day[0].high')?.raw).toBe(now);
  });
});

// The night of the sunny set ends at 5 AM local of June 19 (11:00Z); the noon after it is 18:00Z.
describe.skipIf(!existsSync(join(ROOT, SET, 'manifest.json')))('the low of the night, by the same rule', () => {
  const NEXT_NIGHT: Entry = { validTime: '2026-06-20T01:00:00+00:00/PT13H', value: 5 };
  it('the grid sent again at the end of the night, its entry of the night from 6 AM to 8 AM: that entry is the night\'s low', async () => {
    // 10 C is 50 degrees: under the forecast's night period (57), so the entry is seen to be the one read.
    const [values, asShipped] = await Promise.all([valuesWith(null, true, [{ validTime: '2026-06-19T12:00:00+00:00/PT2H', value: 10 }, NEXT_NIGHT]), valuesWith(null)]);
    expect(asShipped.get('day[0].low')?.text).toBe('57°');
    expect(values.get('day[0].low')?.text).toBe('50°');
    expect(values.get('day[0].high')?.text).toBe('84°');
  });

  it.each([
    ['an entry that ended at 5 AM', [{ validTime: '2026-06-19T01:00:00+00:00/PT10H', value: 1 }, NEXT_NIGHT]],
    ['the next night\'s entry alone', [NEXT_NIGHT]],
  ] as const)('%s is not the night\'s: the forecast\'s night period is read, never another night', async (_name, lows) => {
    const values = await valuesWith(null, true, lows);
    expect(values.get('day[0].low')?.text).toBe('57°');
  });
});

// ---- the evening as recorded ----
const FIX = join(ROOT, 'tests', 'fixtures', 'grid-sent-again');
interface Kept { instant: string; timeZone: string; place: { id: string; name: string; state: string; latitude: number; longitude: number }; files: { path: string; address: string }[] }
const kept = JSON.parse(readFileSync(join(FIX, 'manifest.json'), 'utf8')) as Kept;
const keptFile = (path: string): unknown => JSON.parse(readFileSync(join(FIX, path), 'utf8'));
const byAddress = new Map(kept.files.map((f) => [f.address, f.path]));

describe('Los Angeles as recorded Dec 12, 2026, 9:59 PM PST: the grid had been sent again that evening', () => {
  const NOW = Date.parse(kept.instant);
  const grid = keptFile('grid.json') as GridReply;
  const first = grid.properties.maxTemperature.values[0]!;
  const live = parseAddress(`/?place=${kept.place.id}`, config);
  async function page(): Promise<SourceValues> {
    const outside = async (asked: string): Promise<unknown | null> => {
      const file = byAddress.get(asked);
      return file ? keptFile(file) : null;
    };
    const wait = (): Promise<void> => new Promise((done) => setTimeout(done, 1));
    const source = createSource(config, live, { outside, wait, livePlaces: [kept.place], ceiling: () => 1000 });
    source.values(live, NOW);
    await source.load(live, NOW);
    for (let i = 0; i < 200; i += 1) await Promise.resolve();
    return source.values(live, NOW);
  }

  it('the record is what it says: sent after noon, the day\'s entry begins at 3 PM, none covers noon, no day period is left', () => {
    expect(kept.timeZone).toBe('America/Los_Angeles');
    // Local noon of Dec 12 in Los Angeles is 20:00Z.
    const noon = Date.parse('2026-12-12T20:00:00Z');
    expect(Date.parse(grid.properties.updateTime)).toBeGreaterThan(noon);
    expect(first.validTime).toBe('2026-12-12T23:00:00+00:00/PT5H');
    expect(first.value).toBe(20);
    const periods = (keptFile('forecast.json') as ForecastReply).properties.periods;
    expect(periods.filter((p) => p.isDaytime && p.startTime.startsWith('2026-12-12'))).toEqual([]);
  });

  it('the page shows the day\'s high from that entry (20 C is 68 degrees) and the night\'s low, and tomorrow\'s stay tomorrow\'s', async () => {
    const values = await page();
    expect(values.get('place.name')?.text).toBe('Los Angeles');
    expect(values.get('now.temp')?.text).toBe('61°');
    expect(values.get('day[0].high')?.text).toBe('68°');
    expect(values.get('day[0].low')?.text).toBe('48°');
    expect(values.get('day[1].high')?.text).toBe('67°');
  });
});
