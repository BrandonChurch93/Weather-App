// THE VISITOR'S READINGS WAIT FOR THE SKY OF THEIR STATION TOO (src/data/load.ts, `skyAsk`; src/data/source.ts,
// `skyWatch`). The nearest station's newest record can come with no sky word and no icon from its two addresses and
// with both from its own dated address (MEASURED Dec 29, 2026, Denver, KBJC). That record is asked for by its own
// time; while it is out and the round is young the readings wait, as they wait for the stations (D55), so the page
// does not read the far station's sky and change it a moment later. Held here as well: the wait ends with the hold
// of the readings (a record that lands after it is kept for the next round and changes nothing shown), and a round
// that asks again a place the page already reads holds nothing back.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { STATION_HOLD_MS, obsDatedAddress, type LivePlace, type ReadJson } from '../src/data/load';

const config = loadConfig();
const now = Date.parse('2026-12-21T18:10:00Z'); // 11:10 AM in Boise: the sun is up
const MINUTE = 60 * 1000;
const iso = (ms: number) => new Date(ms).toISOString();
const meridian = { id: 'meridian-id', name: 'Meridian', state: 'ID', latitude: 43.6121, longitude: -116.3915 };
const at = (p: LivePlace) => ({ ...parseAddress('/?data=live', config), place: p.id, data: 'live' as const });
const record = (id: string, sky: string | null, c: number, timeMs: number) => ({ properties: { stationId: id, timestamp: iso(timeMs), icon: sky === null ? null : `https://api.weather.gov/icons/land/day/${sky}?size=medium`, textDescription: sky ?? '', temperature: { value: c, unitCode: 'wmoUnit:degC' } } });

/**
 * A source whose nearest station's newest record (of `near.time`) says no sky by its two addresses and broken cloud
 * by its own, which answers when `dated()` is called; the far station says a clear sky. The 2.0 s hold ends when
 * `hold()` is called.
 */
function start() {
  const near = { time: now - 10 * MINUTE };
  const dateds: (() => void)[] = [];
  const holds: (() => void)[] = [];
  const called: string[] = [];
  const fixture: ReadJson = async (url) => {
    if (url.includes('/points/')) return { properties: { gridId: 'BOI', gridX: 1, gridY: 2, timeZone: 'America/Boise', forecastHourly: 'https://api.weather.gov/gridpoints/BOI/1,2/forecast/hourly' } };
    if (url.endsWith('/stations')) return { features: [{ properties: { stationIdentifier: 'KNEAR' } }, { properties: { stationIdentifier: 'KFAR' } }] };
    if (/\/stations\/KNEAR\/observations\/\d{4}-/.test(url)) {
      const time = near.time;
      await new Promise<void>((resolve) => { dateds.push(resolve); });
      return url === obsDatedAddress('KNEAR', time) ? record('KNEAR', 'bkn', 0, time) : null;
    }
    if (url.includes('/stations/KNEAR/')) return url.endsWith('/latest') ? record('KNEAR', null, 0, near.time) : { features: [record('KNEAR', null, 0, near.time)] };
    if (url.includes('/stations/KFAR/')) return url.endsWith('/latest') ? record('KFAR', 'skc', 10, now - 10 * MINUTE) : { features: [record('KFAR', 'skc', 10, now - 10 * MINUTE)] };
    if (url.includes('/forecast')) return { properties: { updateTime: iso(now), periods: [] } };
    if (url.includes('/gridpoints/')) return { properties: { temperature: { values: [] } } };
    return { features: [] };
  };
  const source = createSource(config, at(meridian), {
    visitor: true, livePlaces: [meridian],
    outside: async (url) => { called.push(url); return fixture(url); },
    wait: (ms) => (ms === STATION_HOLD_MS ? new Promise<void>((resolve) => { holds.push(resolve); }) : Promise.resolve()),
  });
  return { source, near, called, dated: () => { for (const go of dateds.splice(0)) go(); }, hold: () => { for (const go of holds.splice(0)) go(); }, asked: () => dateds.length, skies: () => called.filter((url) => /\/observations\/\d{4}-/.test(url)) };
}
const turns = async (n = 60): Promise<void> => { for (let i = 0; i < n; i += 1) await Promise.resolve(); };
const sky = (source: ReturnType<typeof start>['source'], a: ReturnType<typeof at>, ms = now) => { const v = source.values(a, ms); return `${v.get('now.temp')?.text ?? '-'} ${v.get('now.condition')?.text ?? '-'}`; };
const out = async (asked: () => number): Promise<void> => { for (let i = 0; i < 40 && asked() < 1; i += 1) await turns(); await turns(200); };

describe("the visitor's readings wait for the sky of their station", () => {
  it('does not read the far station\'s sky while the near one\'s record is asked for by its own time', async () => {
    const { source, dated, asked, skies } = start();
    const a = at(meridian);
    const round = source.load(a, now);
    await out(asked);
    // Both stations have answered; the near one's newest record says no sky, and its own address has not answered.
    expect(skies()).toEqual([obsDatedAddress('KNEAR', now - 10 * MINUTE)]);
    expect(sky(source, a)).toBe('- -');
    expect(source.values(a, now).state).toBe('loading');
    dated();
    await round;
    expect(sky(source, a)).toBe('32° Mostly cloudy');
    expect(skies().length).toBe(1);
  });

  it('after 2.0 s reads what it read before this, and a record that lands later changes nothing until the next round', async () => {
    const { source, dated, hold, asked, skies } = start();
    const a = at(meridian);
    const round = source.load(a, now);
    await out(asked);
    expect(sky(source, a)).toBe('- -');
    hold();
    await turns(200);
    // The near station's temperature under the far station's sky: what the page read before the record was asked for.
    expect(sky(source, a)).toBe('32° Sunny');
    dated();
    await round;
    await turns(200);
    expect(sky(source, a)).toBe('32° Sunny');
    // The next round has the record and asks nothing for it.
    await source.load(a, now + 5 * MINUTE);
    await turns(200);
    expect(sky(source, a, now + 5 * MINUTE)).toBe('32° Mostly cloudy');
    expect(skies().length).toBe(1);
  });

  it('a later round holds nothing back: the readings stand while a newer record\'s sky is asked for', async () => {
    const { source, near, dated, asked, skies } = start();
    const a = at(meridian);
    const first = source.load(a, now);
    await out(asked);
    dated();
    await first;
    expect(sky(source, a)).toBe('32° Mostly cloudy');
    // Five minutes on the station has a newer record, with no sky by its two addresses.
    const later = now + 5 * MINUTE;
    near.time = now - MINUTE;
    const round = source.load(a, later);
    await out(asked);
    expect(skies()).toEqual([obsDatedAddress('KNEAR', now - 10 * MINUTE), obsDatedAddress('KNEAR', now - MINUTE)]);
    // The readings are on the page: the temperature never leaves it for the time of the call.
    expect(sky(source, a, later).startsWith('32° ')).toBe(true);
    expect(source.values(a, later).state).not.toBe('loading');
    dated();
    await round;
    await turns(200);
    expect(sky(source, a, later)).toBe('32° Mostly cloudy');
  });
});
