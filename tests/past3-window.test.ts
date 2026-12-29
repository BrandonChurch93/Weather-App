// THE READING 3 HOURS BACK WHERE THE LIST OF 12 DOES NOT REACH IT (fault row 500; src/data/load.ts, `past3Window`).
// MEASURED Dec 12, 2026, 8:13 PM and 8:46 PM MT on the stations of 30 places: PAST 3 HOURS was absent on 40 of 59 Live
// pages. A station that sends a reading every 5 minutes fills its list of 12 in an hour or two, so nothing in it stands
// 3 hours back. Held here: Live then asks that one station, once, for the readings from 3 h 30 min to 2 h 30 min before
// the reading shown. No reply, an empty window, a late reply: the page stands as it stood before, with no error word and
// no second try. A made day and capture never ask.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { CALLS_A_PLACE, PAST3_WAIT_MS, SKIES_A_PLACE, WINDOWS_A_PLACE, obsDatedAddress, obsWindowAddress } from '../src/data/load';
import { createSource, type SourceValues } from '../src/data/source';
import { RECORDED } from './dataSet';

const ROOT = join(__dirname, '..');
const config = loadConfig();
const address = parseAddress('/', config);
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const denver = manifest.places.filter((p) => p.id === 'denver-co');
const recorded = (file: string): unknown => JSON.parse(readFileSync(join(RECORDED, file), 'utf8'));
interface Reading { properties: { timestamp: string; temperature: { value: number | null }; barometricPressure: { value: number | null } } }

const MINUTE = 60 * 1000;
/** The page's clock: 5 minutes after the newest reading of the station shown (KBJC, the first of Denver's ladder). */
const NOW = Date.parse('2026-12-05T06:39:00Z');
const SHOWN = NOW - 5 * MINUTE;
const STATION = 'KBJC';
const LATEST = `https://api.weather.gov/stations/${STATION}/observations/latest`;
const LIST = `https://api.weather.gov/stations/${STATION}/observations?limit=12`;
const WINDOW = obsWindowAddress(STATION, SHOWN);
const isWindow = (asked: string): boolean => asked.includes('/observations?start=');

/** The station's recorded newest reading, moved to so many minutes before the reading shown and so many pascals under it. */
const reading = (minutesBack: number, underPa: number): Reading => {
  const one = recorded('obs/KBJC.json') as Reading;
  one.properties.timestamp = new Date(SHOWN - minutesBack * MINUTE).toISOString().replace('.000Z', '+00:00');
  one.properties.barometricPressure.value = 101360 - underPa;
  return one;
};
const listOf = (steps: readonly Reading[]): unknown => ({ ...(recorded('obslist/KBJC.json') as object), features: steps });
/** A list of 12 from a station that sends every 5 minutes: it ends 55 minutes back. */
const FIVES = Array.from({ length: 12 }, (_, i) => reading(i * 5, i * 2));
/** A list of 12 from a station that sends every 20 minutes: it holds a reading 3 hours back, 180 Pa under. */
const TWENTIES = Array.from({ length: 12 }, (_, i) => reading(i * 20, i * 20));

type Window = 'fails' | 'throws' | 'late' | readonly Reading[];
/** A Live page of Denver. The station shown answers with `list`; its window answers as `window` says. */
function page(list: readonly Reading[], window: Window, most = 1000) {
  const called: string[] = [];
  // A wait of the app runs short here, and a call answers at once: only the late window outlasts the round's wait.
  const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, Math.min(ms, ms === PAST3_WAIT_MS ? 40 : 1)));
  const outside = async (asked: string): Promise<unknown | null> => {
    called.push(asked);
    if (asked === LATEST) return reading(0, 0);
    if (asked === LIST) return listOf(list);
    if (isWindow(asked)) {
      if (window === 'fails') return null;
      if (window === 'throws') throw new Error('no reply');
      if (window === 'late') {
        await new Promise((done) => setTimeout(done, 120));
        return listOf([reading(185, 300)]);
      }
      return listOf(window);
    }
    const file = byAddress.get(asked);
    return file ? recorded(file) : null;
  };
  const source = createSource(config, address, { outside, wait, livePlaces: denver, ceiling: () => most });
  const read = async (ms: number): Promise<SourceValues> => {
    source.values(address, ms);
    await source.load(address, ms);
    for (let i = 0; i < 200; i += 1) await Promise.resolve();
    return source.values(address, ms);
  };
  const windows = (): string[] => called.filter(isWindow);
  return { called, source, read, windows };
}
/** The names values.ts writes for a place (those written under a plain name), read from the file itself. */
const NAMES = [...new Set([...readFileSync(join(ROOT, 'src', 'data', 'values.ts'), 'utf8').matchAll(/put\('([a-z0-9_.[\]]+)'/g)].map((found) => found[1]!))].sort();
/** Every value of the page but the pressure's change, as text. */
const others = (values: SourceValues): string => JSON.stringify(NAMES.filter((name) => name !== 'pres.past3' && name !== 'pres.trend').map((name) => [name, values.get(name)?.text]));

describe('the reading 3 hours back, asked for where the list of 12 does not hold it', () => {
  it('the 12 hold it: no call more is made', async () => {
    const p = page(TWENTIES, 'fails');
    const values = await p.read(NOW);
    expect(values.get('pres.past3')?.text).toBe('+0.05 in');
    expect(p.windows()).toEqual([]);
    // POINT, STATIONS, GRID, HOURLY, FORECAST, OBS and OBSLIST of 4 stations, and ALERTS; and the newest record of the
    // station shown by its own time, for it says no sky as recorded (src/data/load.ts, `skyAsk`, Dec 29, 2026).
    expect(p.called.filter((asked) => asked === obsDatedAddress(STATION, SHOWN)).length).toBe(SKIES_A_PLACE);
    expect(p.called.length).toBe(CALLS_A_PLACE + 1 + SKIES_A_PLACE);
  });

  it('the 12 hold nothing 3 hours back and the window holds several: one call, and the nearest to 3 hours back is taken', async () => {
    const p = page(FIVES, [reading(155, 100), reading(185, 300), reading(205, 500)]);
    const values = await p.read(NOW);
    expect(p.windows()).toEqual([WINDOW]);
    expect(WINDOW).toBe('https://api.weather.gov/stations/KBJC/observations?start=2026-12-05T03:04:00Z&end=2026-12-05T04:04:00Z');
    // 300 Pa is 0.0886 in: the reading 3 h 5 min back, not the one 2 h 35 min back (0.03) nor 3 h 25 min back (0.15).
    expect(values.get('pres.past3')?.text).toBe('+0.09 in');
    expect(values.get('pres.trend')?.text).toBe('Rising');
    expect(values.state).toBeNull();
    expect(p.called.length).toBe(CALLS_A_PLACE + 1 + SKIES_A_PLACE + WINDOWS_A_PLACE);
    // The window gives the pressure 3 hours back and nothing else: every other value stands as with no window at all.
    expect(others(values)).toBe(others(await page(FIVES, 'fails').read(NOW)));
    // The rounds after ask no window again while what the first one gave still reaches 3 hours back.
    const later = await p.read(NOW + 10 * MINUTE);
    expect(p.windows().length).toBe(1);
    expect(later.get('pres.past3')?.text).toBe('+0.09 in');
  });

  it('the only reading of the window stands 30 minutes off: it is taken; a window never gives any other value', async () => {
    const cold = reading(210, 200);
    cold.properties.temperature.value = -30;
    const p = page(FIVES.map((one) => ({ ...one, properties: { ...one.properties, temperature: { ...one.properties.temperature, value: null } } })), [cold]);
    const values = await p.read(NOW);
    expect(values.get('pres.past3')?.text).toBe('+0.06 in');
    expect(NAMES.length).toBeGreaterThan(40);
    expect(values.get('now.temp')).toBeDefined();
    expect(JSON.stringify(NAMES.map((name) => values.get(name)?.text))).not.toContain('-22');
  });

  it('the window is empty: PAST 3 HOURS is absent as before, with no error word and no second call', async () => {
    const p = page(FIVES, []);
    const values = await p.read(NOW);
    expect(values.get('pres.past3')).toBeUndefined();
    expect(values.get('pres.value')?.text).toBe('29.93 in');
    expect(values.state).toBeNull();
    expect(values.down).toBeNull();
    expect(p.windows().length).toBe(1);
    expect(p.source.log().some((said) => /ceiling|window/i.test(said))).toBe(false);
  });

  it('the window call fails: the same, and it is tried once, not three times', async () => {
    for (const how of ['fails', 'throws'] as const) {
      const p = page(FIVES, how);
      const values = await p.read(NOW);
      expect(values.get('pres.past3')).toBeUndefined();
      expect(values.state).toBeNull();
      expect(values.down).toBeNull();
      expect(p.windows().length).toBe(1);
      expect(others(values)).toBe(others(await page(FIVES, []).read(NOW)));
    }
  });

  it('a slow answer is left out of the round; when it has come the next round has it and asks nothing', async () => {
    const p = page(FIVES, 'late');
    const first = await p.read(NOW);
    expect(first.get('pres.past3')).toBeUndefined();
    expect(first.state).toBeNull();
    await new Promise((done) => setTimeout(done, 150));
    const next = await p.read(NOW + 10 * MINUTE);
    expect(next.get('pres.past3')?.text).toBe('+0.09 in');
    expect(p.windows().length).toBe(1);
  });

  it('a window is never the call that meets the ceiling: with no call left it is not asked, and nothing is refused', async () => {
    const round = CALLS_A_PLACE + 1;
    const p = page(FIVES, [reading(185, 300)], round);
    const values = await p.read(NOW);
    expect(p.called.length).toBe(round);
    expect(p.windows()).toEqual([]);
    expect(values.state).toBeNull();
    expect(p.source.log().some((said) => said.includes('ceiling'))).toBe(false);
  });

  it.skipIf(!existsSync(join(ROOT, 'data', 'showcase', 'kinds', 'sunny', 'manifest.json')))('a made day and capture never ask, whatever their lists hold', async () => {
    const called: string[] = [];
    const outside = async (asked: string): Promise<unknown | null> => {
      called.push(asked);
      return null;
    };
    const SET = 'data/showcase/kinds/sunny/';
    const json = async (file: string): Promise<unknown> => {
      if (!existsSync(join(ROOT, file))) return null;
      const reply = JSON.parse(readFileSync(join(ROOT, file), 'utf8')) as { features?: unknown[] };
      // The station's list cut to its newest reading: nothing 3 hours back.
      return file === `${SET}obslist/KBJC.json` && reply.features ? { ...reply, features: reply.features.slice(0, 1) } : reply;
    };
    const bytes = async (file: string): Promise<Uint8Array | null> => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
    for (const where of ['/pressure?mode=capture&kind=sunny', '/pressure']) {
      const at = parseAddress(where, config);
      const source = createSource(config, at, { shipped: json, shippedBytes: bytes, outside, wait: async () => undefined });
      await source.load(at);
      const values = source.values(at, Date.parse(config.showcase.moment));
      expect(values.get('pres.past3')).toBeUndefined();
    }
    expect(called.filter(isWindow)).toEqual([]);
  });
});
