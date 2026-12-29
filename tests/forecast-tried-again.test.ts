// A FORECAST THE ROUND STILL TRIES AGAIN IS NOT "UNAVAILABLE" (src/data/source.ts, `settledFiles`; the lead's review of
// Dec 28, 2026, 6:18 PM MST: the Forecast page of live Denver read "Forecast unavailable for this location." on one
// run where the other runs of the same minutes showed the forecast). A call is told failed at its first failed try
// and the round tries it again 5 s and 30 s later (src/data/load.ts, `RETRY_WAITS_MS`). MEASURED Dec 28, 2026 in a
// browser (Denver, the weather service's first answer to the hourly and the daily call made a 500): the page read
// "Forecast unavailable for this location." from the tap until the second try landed 5 s later. Whether that is what
// the lead's run met is not known; it is the one way found to that page with the weather service up.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import type { LivePlace, ReadJson } from '../src/data/load';

const config = loadConfig();
const now = Date.parse('2026-12-21T18:10:00Z');
const iso = (ms: number) => new Date(ms).toISOString();
const meridian = { id: 'meridian-id', name: 'Meridian', state: 'ID', latitude: 43.6121, longitude: -116.3915 };
const at = (p: LivePlace) => ({ ...parseAddress('/?data=live', config), place: p.id, data: 'live' as const });
const feed = () => ({ properties: {
  updateTime: iso(now),
  periods: [19, 21].map(h => ({
    startTime: iso(Date.UTC(2026, 11, 21, h)), endTime: iso(Date.UTC(2026, 11, 21, h + 1)),
    temperature: 41, temperatureUnit: 'F', detailedForecast: 'Dry and clear.',
    probabilityOfPrecipitation: { value: 0, unitCode: 'wmoUnit:percent' },
  })),
} });
const fixture: ReadJson = async url => {
  if (url.includes('/points/')) return { properties: { gridId: 'BOI', gridX: 1, gridY: 2, timeZone: 'America/Boise', forecastHourly: 'https://api.weather.gov/gridpoints/BOI/1,2/forecast/hourly' } };
  if (url.endsWith('/stations')) return { features: [{ properties: { stationIdentifier: 'KBOI' } }] };
  if (url.endsWith('/latest')) return { properties: { stationId: 'KBOI', timestamp: iso(now), temperature: { value: 10, unitCode: 'wmoUnit:degC' } } };
  if (url.includes('/forecast')) return feed();
  if (url.includes('/gridpoints/')) return { properties: { temperature: { values: [] } } };
  return { features: [] };
};
const isForecast = (url: string): boolean => /\/forecast(?:\/hourly)?(?:\?|$)/.test(url);

/** A source whose forecast calls fail `fails` times each; the waits between tries are held until `go` is called. */
function start(fails: number) {
  const tried = new Map<string, number>();
  const waits: (() => void)[] = [];
  const source = createSource(config, at(meridian), {
    visitor: true, livePlaces: [meridian],
    outside: async (url) => {
      if (!isForecast(url)) return fixture(url);
      const n = (tried.get(url) ?? 0) + 1;
      tried.set(url, n);
      return n <= fails ? null : fixture(url);
    },
    // A wait of the round (a try again is one): held, so the test stands between two tries.
    wait: (ms) => (ms >= 5000 ? new Promise<void>((resolve) => { waits.push(resolve); }) : Promise.resolve()),
  });
  return { source, tried, go: () => { for (const wait of waits.splice(0)) wait(); }, waiting: () => waits.length };
}
const turns = async (n = 40): Promise<void> => { for (let i = 0; i < n; i += 1) await Promise.resolve(); };

describe('a forecast the round still tries again', () => {
  it('reads "Loading forecast" between a failed first try and the try after it, then the forecast', async () => {
    const { source, tried, go, waiting } = start(1);
    const a = at(meridian);
    const round = source.load(a, now);
    for (let i = 0; i < 20 && waiting() < 2; i += 1) await turns();
    // Both forecast calls have failed once and wait to be tried again; the station's reading is in.
    expect([...tried.values()]).toEqual([1, 1]);
    const between = source.values(a, now);
    expect(between.get('now.temp')).toBeTruthy();
    expect(between.forecast?.hours ?? []).toEqual([]);
    expect(between.forecastStatus).toBe('Loading forecast');
    go();
    await round;
    const after = source.values(a, now);
    expect(after.forecast?.hours[0].tempF).toBe(41);
    expect(after.forecastStatus).toBeNull();
  });

  it('is called unavailable once every try of both calls has failed, the round still open or not', async () => {
    const { source, tried, go, waiting } = start(99);
    const a = at(meridian);
    const round = source.load(a, now);
    for (let i = 0; i < 20 && waiting() < 2; i += 1) await turns();
    expect(source.values(a, now).forecastStatus).toBe('Loading forecast');
    go();
    for (let i = 0; i < 20 && waiting() < 2; i += 1) await turns();
    expect(source.values(a, now).forecastStatus).toBe('Loading forecast'); // the last try is still to come
    go();
    await turns(200);
    go();
    await round;
    expect([...tried.values()]).toEqual([3, 3]);
    const after = source.values(a, now);
    expect(after.forecastStatus).toBeNull();
    expect(after.forecast?.hours ?? []).toEqual([]);
  });
});
