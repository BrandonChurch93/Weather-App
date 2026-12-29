// THE VISITOR'S READINGS WAIT FOR THEIR STATIONS (D55; src/data/source.ts, `visitorHold`). The lead's review of
// Dec 28, 2026: one phone read "Clear" and another "Mostly clear" about two minutes apart. The visitor's round wrote
// each reply as it landed, so the first station to answer named the sky and the nearest one changed it when it came.
// MEASURED Dec 28, 2026, 8:20 PM MT in a browser, Denver, the nearest station's replies held 5 s: the page read
// "30° Clear" (KAPA) and 4.8 s later "32° Mostly cloudy" (KBKF). Whether that is what the lead's two runs met is not
// known (two records of one station two minutes apart may differ too); it is the one way found for two visits at one
// moment to read two skies.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { STATION_HOLD_MS, type LivePlace, type ReadJson } from '../src/data/load';

const config = loadConfig();
const now = Date.parse('2026-12-21T18:10:00Z'); // 11:10 AM in Boise: the sun is up
const iso = (ms: number) => new Date(ms).toISOString();
const meridian = { id: 'meridian-id', name: 'Meridian', state: 'ID', latitude: 43.6121, longitude: -116.3915 };
const at = (p: LivePlace) => ({ ...parseAddress('/?data=live', config), place: p.id, data: 'live' as const });
const record = (id: string, sky: string, c: number) => ({ properties: { stationId: id, timestamp: iso(now - 600000), icon: `https://api.weather.gov/icons/land/day/${sky}?size=medium`, textDescription: sky, temperature: { value: c, unitCode: 'wmoUnit:degC' } } });
const fixture: ReadJson = async url => {
  if (url.includes('/points/')) return { properties: { gridId: 'BOI', gridX: 1, gridY: 2, timeZone: 'America/Boise', forecastHourly: 'https://api.weather.gov/gridpoints/BOI/1,2/forecast/hourly' } };
  if (url.endsWith('/stations')) return { features: [{ properties: { stationIdentifier: 'KNEAR' } }, { properties: { stationIdentifier: 'KFAR' } }] };
  if (url.includes('/stations/KNEAR/')) return url.endsWith('/latest') ? record('KNEAR', 'bkn', 0) : { features: [record('KNEAR', 'bkn', 0)] };
  if (url.includes('/stations/KFAR/')) return url.endsWith('/latest') ? record('KFAR', 'skc', 10) : { features: [record('KFAR', 'skc', 10)] };
  if (url.includes('/forecast')) return { properties: { updateTime: iso(now), periods: [] } };
  if (url.includes('/gridpoints/')) return { properties: { temperature: { values: [] } } };
  return { features: [] };
};

/** A source whose nearest station answers when `near()` is called, and whose 2.0 s hold ends when `hold()` is. */
function start() {
  const nears: (() => void)[] = [];
  const holds: (() => void)[] = [];
  const source = createSource(config, at(meridian), {
    visitor: true, livePlaces: [meridian],
    outside: async (url) => {
      if (url.includes('/stations/KNEAR/')) await new Promise<void>((resolve) => { nears.push(resolve); });
      return fixture(url);
    },
    wait: (ms) => (ms === STATION_HOLD_MS ? new Promise<void>((resolve) => { holds.push(resolve); }) : Promise.resolve()),
  });
  return { source, near: () => { for (const go of nears.splice(0)) go(); }, hold: () => { for (const go of holds.splice(0)) go(); }, asked: () => nears.length };
}
const turns = async (n = 60): Promise<void> => { for (let i = 0; i < n; i += 1) await Promise.resolve(); };
const sky = (source: ReturnType<typeof start>['source'], a: ReturnType<typeof at>) => { const v = source.values(a, now); return `${v.get('now.temp')?.text ?? '-'} ${v.get('now.condition')?.text ?? '-'}`; };

describe("the visitor's readings wait for their stations", () => {
  it('does not read the far station while the near one is out and the round is young', async () => {
    const { source, near, asked } = start();
    const a = at(meridian);
    const round = source.load(a, now);
    for (let i = 0; i < 20 && asked() < 2; i += 1) await turns();
    await turns(200);
    // The far station has answered (50°, Sunny); the near one has not.
    expect(sky(source, a)).toBe('- -');
    expect(source.values(a, now).state).toBe('loading');
    near();
    await round;
    expect(sky(source, a)).toBe('32° Mostly cloudy');
  });

  it('after 2.0 s reads the lower step of the ladder, and the near station when it comes', async () => {
    const { source, near, hold, asked } = start();
    const a = at(meridian);
    const round = source.load(a, now);
    for (let i = 0; i < 20 && asked() < 2; i += 1) await turns();
    await turns(200);
    expect(sky(source, a)).toBe('- -');
    hold();
    await turns();
    expect(sky(source, a)).toBe('50° Sunny');
    near();
    await round;
    expect(sky(source, a)).toBe('32° Mostly cloudy');
  });
});
