// A STATION'S NEWEST RECORD IS ASKED ONCE MORE, BY ITS OWN TIME, WHERE IT SAYS NO SKY (src/data/load.ts, `skyAsk`).
// SEEN by the lead on Dec 29, 2026: two devices minutes apart read "Mostly cloudy" and "Sunny" for one place. MEASURED
// that day, 10:50 AM MT, Denver's first station (KBJC), its record of 16:45Z: the newest record's address (4 asks) and
// the list of 12 (4 asks) gave it with no sky word and no icon; its own address (2 asks) gave the same record with
// "Partly Cloudy" and its icon. So the condition now came from an older record or from the next station, and turned
// with the minute the older record passed 90 minutes. Held here: Live asks that one record by its own time, once a
// visit; where it says the sky it stands in for the station's newest; no reply, a late one, a record of another time:
// the page stands as it stood before, with no error word and no second try. Never the call that meets the ceiling.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { CALLS_A_PLACE, SKIES_A_PLACE, SKY_WAIT_MS, STATION_HOLD_MS, WINDOWS_A_PLACE, lawfulMinute, NWS_HOST, obsDatedAddress, path, skyAsk, skyRecord } from '../src/data/load';
import { createSource, type SourceValues } from '../src/data/source';
import { RECORDED } from './dataSet';

const config = loadConfig();
const address = parseAddress('/', config);
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const denver = manifest.places.filter((p) => p.id === 'denver-co');
const recorded = (file: string): unknown => JSON.parse(readFileSync(join(RECORDED, file), 'utf8'));
interface Reading { properties: { timestamp: string; stationId?: string; icon: string | null; textDescription: string | null; temperature: { value: number | null } } }

const MINUTE = 60 * 1000;
/** The page's clock: 5 minutes after the newest reading of the station shown (KBJC, the first of Denver's ladder). */
const NOW = Date.parse('2026-12-05T06:39:00Z');
const SHOWN = NOW - 5 * MINUTE;
const STATION = 'KBJC';
const LATEST = `https://api.weather.gov/stations/${STATION}/observations/latest`;
const LIST = `https://api.weather.gov/stations/${STATION}/observations?limit=12`;
const DATED = obsDatedAddress(STATION, SHOWN);
const ICON = 'https://api.weather.gov/icons/land/night/sct?size=medium';

/** The station's recorded newest reading (it says no sky), moved to so many minutes before the reading shown; with a sky where one is named. */
const reading = (minutesBack: number, sky: string | null = null): Reading => {
  const one = recorded('obs/KBJC.json') as Reading;
  one.properties.timestamp = new Date(SHOWN - minutesBack * MINUTE).toISOString().replace('.000Z', '+00:00');
  one.properties.icon = sky === null ? null : ICON;
  one.properties.textDescription = sky ?? '';
  return one;
};
const listOf = (steps: readonly Reading[]): unknown => ({ ...(recorded('obslist/KBJC.json') as object), features: steps });

type Dated = 'fails' | 'throws' | 'late' | 'slow' | Reading;
/** A Live page of Denver. Its first station's newest record and its list say no sky; the record's own address answers as `dated` says. */
function page(dated: Dated, most = 1000, newest: Reading = reading(0)) {
  const called: string[] = [];
  // A wait of the app runs short here, and a call answers at once: only the late record outlasts the time a round
  // stays open for it (`SKY_WAIT_MS`), 40 ms here.
  const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, Math.min(ms, ms === SKY_WAIT_MS || ms === STATION_HOLD_MS ? 40 : 1)));
  /** The station's newest record: a later round can find a newer one (`newer`). */
  const now = { newest, back: 0 };
  const outside = async (asked: string): Promise<unknown | null> => {
    called.push(asked);
    if (asked === LATEST) return now.newest;
    if (asked === LIST) return listOf([now.newest, reading(now.back + 20), reading(now.back + 40)]);
    if (asked === obsDatedAddress(STATION, SHOWN - now.back * MINUTE)) {
      if (dated === 'fails') return null;
      if (dated === 'throws') throw new Error('no reply');
      if (dated === 'late' || dated === 'slow') {
        // Late: past the round's wait for it (40 ms here). Slow: inside it.
        const back = now.back;
        await new Promise((done) => setTimeout(done, dated === 'late' ? 120 : 20));
        return reading(back, 'Partly Cloudy');
      }
      return dated;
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
  const skies = (): string[] => called.filter((asked) => /\/observations\/\d{4}-/.test(asked));
  /** The station has a newer record, so many minutes after the first, and it says no sky either. */
  const newer = (minutes: number): void => { now.back = -minutes; now.newest = reading(-minutes); };
  return { called, source, read, skies, newer };
}
/** The condition now as the page words it, and the code of the picture it is drawn with. */
const said = (values: SourceValues): { words: string | undefined; raw: unknown } => {
  const now = values.get('now.condition') as { text?: string; raw?: unknown } | undefined;
  return { words: now?.text, raw: now?.raw };
};
/** The record's own sky (its icon says scattered cloud); with no sky from it the page reads the next station's, which is clear. */
const OWN = { words: 'Partly cloudy', raw: 'I09' };
/** A round's calls with the dated record left out: POINT, STATIONS, GRID, HOURLY, FORECAST, OBS and OBSLIST of 4 stations, ALERTS, and the pressure's window (the list here reaches 40 minutes back). */
const ROUND = CALLS_A_PLACE + 1 + WINDOWS_A_PLACE;

describe('the rule: which record is asked by its own time', () => {
  const files = (latest: Reading | null, list: readonly Reading[], station = STATION): Record<string, unknown> => ({ ...(latest ? { [path.obs(station)]: latest } : {}), [path.obsList(station)]: listOf(list) });
  it('the first station\'s newest record says no sky: that record, by the service\'s own name for it', () => {
    expect(skyAsk([{ id: STATION }], files(reading(0), [reading(0), reading(20, 'Clear')]), NOW)).toEqual({ station: STATION, address: DATED, time: SHOWN });
    expect(DATED).toBe('https://api.weather.gov/stations/KBJC/observations/2026-12-05T06:34:00+00:00');
  });
  it('the newest says the sky, in either reply: nothing is asked', () => {
    expect(skyAsk([{ id: STATION }], files(reading(0, 'Clear'), [reading(0), reading(20)]), NOW)).toBeNull();
    expect(skyAsk([{ id: STATION }], files(reading(0), [reading(0, 'Clear'), reading(20)]), NOW)).toBeNull();
    // The list's head is newer than the newest record's address gave (SEEN at Kemmerer, values.ts): the head is the newest.
    expect(skyAsk([{ id: STATION }], files(reading(20), [reading(0, 'Clear'), reading(20)]), NOW)).toBeNull();
    expect(skyAsk([{ id: STATION }], files(reading(20, 'Clear'), [reading(0), reading(20)]), NOW)).toEqual({ station: STATION, address: DATED, time: SHOWN });
  });
  it('a station with no fresh record is passed over; with no station holding one, nothing is asked', () => {
    const old = files(reading(200), [reading(200)], 'KAAA');
    expect(skyAsk([{ id: 'KAAA' }, { id: STATION }], { ...old, ...files(reading(0), [reading(0)]) }, NOW)).toEqual({ station: STATION, address: DATED, time: SHOWN });
    expect(skyAsk([{ id: 'KAAA' }], old, NOW)).toBeNull();
    expect(skyAsk([], {}, NOW)).toBeNull();
    // The second station is never asked about while the first holds a fresh record: one call a place at the most.
    expect(skyAsk([{ id: STATION }, { id: 'KAAA' }], { ...files(reading(0, 'Clear'), []), ...files(reading(0), [], 'KAAA') }, NOW)).toBeNull();
  });
  it('what came back is taken only where it is that very record of that station and says a sky this app draws', () => {
    const whole = reading(0, 'Partly Cloudy');
    expect(skyRecord(whole, STATION, SHOWN)).toBe(whole);
    expect(skyRecord(reading(20, 'Partly Cloudy'), STATION, SHOWN)).toBeNull();
    expect(skyRecord(reading(0), STATION, SHOWN)).toBeNull();
    expect(whole.properties.stationId).toBe(STATION);
    expect(skyRecord(whole, 'KAAA', SHOWN)).toBeNull();
    expect(skyRecord(null, STATION, SHOWN)).toBeNull();
    expect(skyRecord({ properties: { timestamp: whole.properties.timestamp, icon: 'https://api.weather.gov/icons/land/night/no_such_code?size=medium' } }, STATION, SHOWN)).toBeNull();
  });
  it('is counted in the most a lawful minute asks: one a place, tried once', () => {
    expect(SKIES_A_PLACE).toBe(1);
    expect(lawfulMinute(NWS_HOST, 3) - lawfulMinute(NWS_HOST, 2)).toBe(CALLS_A_PLACE * 3 + 1 + SKIES_A_PLACE);
  });
});

describe('a Live page whose first station\'s newest record says no sky', () => {
  it('the record\'s own address says the sky: the condition now is that record\'s, and one call more was made', async () => {
    const without = await page('fails').read(NOW);
    const p = page(reading(0, 'Partly Cloudy'));
    const values = await p.read(NOW);
    expect(p.skies()).toEqual([DATED]);
    expect(p.called.length).toBe(ROUND + SKIES_A_PLACE);
    expect(said(values)).toEqual(OWN);
    expect(said(without)).toEqual({ words: 'Clear', raw: 'I07' });
    expect(values.state).toBeNull();
    // The record is the same record: the temperature and the rest stand as they stood.
    expect(values.get('now.temp')?.text).toBeDefined();
    expect(values.get('now.temp')?.text).toBe(without.get('now.temp')?.text);
  });

  it('nothing waits for the record: the readings show with the sky the page has, and the record corrects it in place where it lands in the round', async () => {
    for (const how of ['slow', 'late'] as const) {
      const p = page(how);
      const seen: (string | undefined)[] = [];
      p.source.values(address, NOW);
      const loading = p.source.load(address, NOW);
      for (let i = 0; i < 60; i += 1) {
        await new Promise((done) => setTimeout(done, 1));
        const now = p.source.values(address, NOW);
        const words = now.get('now.condition')?.text;
        // The temperature and the sky come in together, when the stations have answered.
        expect(now.get('now.temp') === undefined, `${how} ${i}`).toBe(words === undefined);
        if (seen.length === 0 || seen[seen.length - 1] !== words) seen.push(words);
      }
      await loading;
      // The next station's sky first, as before the record was asked for. In time: the record's own after it, in place. Late: nothing more in this round.
      expect(seen.filter((words) => words !== undefined), how).toEqual(how === 'slow' ? ['Clear', 'Partly cloudy'] : ['Clear']);
    }
  });

  it('a later round holds nothing back: the readings the page already shows stay while a newer record\'s sky is asked for', async () => {
    const p = page('slow');
    expect(said(await p.read(NOW))).toEqual(OWN);
    p.newer(20);
    const later = NOW + 25 * MINUTE;
    const seen: (string | undefined)[] = [];
    p.source.values(address, later);
    const loading = p.source.load(address, later);
    for (let i = 0; i < 60; i += 1) {
      await new Promise((done) => setTimeout(done, 1));
      const now = p.source.values(address, later);
      expect(now.get('now.temp'), `${i}`).toBeDefined();
      const words = now.get('now.condition')?.text;
      if (seen.length === 0 || seen[seen.length - 1] !== words) seen.push(words);
    }
    await loading;
    expect(p.skies()).toEqual([DATED, obsDatedAddress(STATION, SHOWN + 20 * MINUTE)]);
    // The sky is the first record's until the round is whole, and the newer record's own after it: never none.
    expect(seen).toEqual(['Partly cloudy']);
    expect(said(p.source.values(address, later))).toEqual(OWN);
  });

  it('a record is asked so once a visit: the rounds after hold what it gave', async () => {
    const p = page(reading(0, 'Partly Cloudy'));
    await p.read(NOW);
    const later = await p.read(NOW + 10 * MINUTE);
    expect(p.skies()).toEqual([DATED]);
    expect(said(later)).toEqual(OWN);
  });

  it('no reply, a thrown call, a record with no sky: the page stands as before, with no error word, and it is tried once', async () => {
    const before = said(await page('fails').read(NOW));
    expect(before).not.toEqual(OWN);
    for (const how of ['fails', 'throws', reading(0)] as const) {
      const p = page(how);
      const values = await p.read(NOW);
      expect(p.skies()).toEqual([DATED]);
      expect(said(values)).toEqual(before);
      expect(values.state).toBeNull();
      expect(values.down).toBeNull();
      await p.read(NOW + 10 * MINUTE);
      expect(p.skies()).toEqual([DATED]);
      expect(p.source.log().some((line) => /ceiling/i.test(line))).toBe(false);
    }
  });

  it('a slow answer is left out of the round; when it has come the next round has it and asks nothing', async () => {
    const p = page('late');
    const first = await p.read(NOW);
    expect(said(first)).toEqual(said(await page('fails').read(NOW)));
    expect(first.state).toBeNull();
    await new Promise((done) => setTimeout(done, 150));
    const next = await p.read(NOW + 10 * MINUTE);
    expect(said(next)).toEqual(OWN);
    expect(p.skies()).toEqual([DATED]);
  });

  it('is never the call that meets the ceiling: with no call left it is not asked, and nothing is refused', async () => {
    const round = CALLS_A_PLACE + 1;
    const p = page(reading(0, 'Partly Cloudy'), round);
    const values = await p.read(NOW);
    expect(p.called.length).toBe(round);
    expect(p.skies()).toEqual([]);
    expect(values.state).toBeNull();
    expect(p.source.log().some((line) => line.includes('ceiling'))).toBe(false);
  });

  it('the newest record says the sky already: no call more', async () => {
    const p = page('fails', 1000, reading(0, 'Partly Cloudy'));
    const values = await p.read(NOW);
    expect(p.skies()).toEqual([]);
    expect(p.called.length).toBe(ROUND);
    expect(said(values)).toEqual(OWN);
  });
});
