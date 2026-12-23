import { describe, expect, it, vi } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fromDisk, RECORDED } from './dataSet';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource, type SourceOptions } from '../src/data/source';
import { decodePng, parseFieldsMeta, valueAt } from '../src/data/fields';
import { DATA_REPO, pointAddress, type DeviceReply, type LivePlace, type ReadJson, type ReplyStore } from '../src/data/load';

const config = loadConfig();
const now = Date.parse('2026-12-21T18:10:00Z');
const iso = (ms: number) => new Date(ms).toISOString();
const meridian = { id: 'meridian-id', name: 'Meridian', state: 'ID', latitude: 43.6121, longitude: -116.3915 };
const boise = { ...meridian, id: 'boise-id', name: 'Boise', longitude: -116.205 };
const at = (p: LivePlace) => ({ ...parseAddress('/?data=live', config), place: p.id, data: 'live' as const });
const start = (outside: ReadJson, extra: SourceOptions = {}) =>
  createSource(config, at(meridian), { visitor: true, outside, wait: async () => {}, livePlaces: [meridian], ...extra });
const point = (gridX = 1) => ({ properties: {
  gridId: 'BOI', gridX, gridY: 2, timeZone: 'America/Boise',
  forecastHourly: 'https://api.weather.gov/gridpoints/BOI/' + gridX + ',2/forecast/hourly',
} });
const feed = (temperature = 41, updateTime = now) => ({ properties: {
  updateTime: iso(updateTime),
  periods: [19, 21].map(h => ({
    startTime: iso(Date.UTC(2026, 11, 21, h)), endTime: iso(Date.UTC(2026, 11, 21, h + 1)),
    temperature, temperatureUnit: 'F', detailedForecast: 'Dry and clear.',
    probabilityOfPrecipitation: { value: 0, unitCode: 'wmoUnit:percent' },
  })),
} });
const obs = (station = 'KBOI', ms = now) => ({ properties: {
  stationId: station, timestamp: iso(ms), temperature: { value: 10, unitCode: 'wmoUnit:degC' },
} });
const fixture: ReadJson = async url => {
  if (url.includes('/points/')) return point(url.endsWith('-116.205') ? 3 : 1);
  if (url.endsWith('/stations')) return { features: [{ properties: { stationIdentifier: 'KBOI' } }] };
  if (url.endsWith('/latest')) return obs();
  if (url.includes('/forecast')) return feed(url.includes('/3,2/') ? 61 : 41);
  if (url.includes('/gridpoints/')) return { properties: { temperature: { values: [] } } };
  return { features: [] };
};
function deferred() {
  let finish!: (value: unknown) => void;
  const pending = new Promise<unknown>(resolve => { finish = resolve; });
  return { finish, pending };
}
function memory(): ReplyStore {
  const replies: Record<string, DeviceReply> = {};
  return { all: async () => ({ ...replies }), put: async entries => { Object.assign(replies, entries); }, drop: async files => files.forEach(f => delete replies[f]) };
}

describe('visitor weather products', () => {
  it('loads state lines only on Map and reuses them after a return to Forecast', async () => {
    const fields = join(RECORDED, '..', '..', 'showcase', 'day', 'fields');
    const instant = Date.parse(config.showcase.moment);
    const analysisDir = join(fields, 'now', '2026061902');
    const modelDir = join(fields, 'forecast', '2026061818');
    const sample = async (dir: string, file: string) => {
      const meta = parseFieldsMeta(JSON.parse(readFileSync(join(dir, 'meta.json'), 'utf8')));
      const png = await decodePng(readFileSync(join(dir, file)));
  const temp = valueAt(meta, 'temp', png, 39.74, -104.99);
      if (temp == null) throw new Error(`Denver temperature missing in ${file}`);
      return temp;
    };
    const offset = await sample(analysisDir, 'temp.png') - await sample(modelDir, 'temp-f08.png');
    const expected = await Promise.all([3, 6].map(async step => {
      const model = await sample(modelDir, `temp-f${8 + step}.png`);
      return Math.round(model + offset * (1 - step / 6));
    }));
    expect(expected[0]).not.toBe(expected[1]);
    const stateLines = vi.fn(() => fromDisk(join(__dirname, '..', 'pipeline/showcase/states.json')));
    const loaded: string[] = [];
    const source = start(async (url) => {
      if (!url.startsWith(DATA_REPO)) return fixture(url);
      const path = join(fields, url.slice(DATA_REPO.length));
      if (!existsSync(path)) return null;
      const data = await fromDisk(path) as Record<string, unknown>;
      delete data.authored;
      return data;
    }, {
      places: () => fromDisk(join(__dirname, '..', 'data/places/places.json')),
      stateLines,
      outsideBytes: async (url) => {
        if (!url.startsWith(DATA_REPO)) return null;
        const path = join(fields, url.slice(DATA_REPO.length));
        if (!existsSync(path)) return null;
        loaded.push(path);
        return new Uint8Array(readFileSync(path));
      },
    });
    const forecast = at(meridian);
    await source.load(forecast, instant);
    source.values(forecast, instant);
    expect(stateLines).not.toHaveBeenCalled();

    for (const [index, step] of [3, 6].entries()) {
      const map = { ...forecast, route: 'map' as const, layer: 'temperature' as const, step };
      source.values(map, instant);
      await vi.waitFor(() => {
        const seen = source.values(map, instant);
        if (index === 0) expect(loaded.length).toBeGreaterThan(0);
        expect(seen.get('city[denver-co].temp' as never)?.text).toBe(`${expected[index]}°`);
      }, { timeout: 8000 });
      expect(stateLines).toHaveBeenCalledTimes(1);
      source.values(forecast, instant);
    }
  }, 20000);

  it('keeps loading the forecast when the station temperature arrives first', async () => {
    const delay = deferred();
    const a = at(meridian);
    const s = start(async url => /\/(forecast|hourly)(?:\?|$)/.test(url) ? delay.pending : fixture(url));
    const observed = new Promise<void>(resolve => s.onChange(() => {
      if (s.values(a, now).weather?.station === 'KBOI') resolve();
    }));
    const round = s.load(a, now);
    expect(s.values(a, now).forecastStatus).toBe('Loading forecast');
    await observed;
    const v = s.values(a, now);
    expect(v.get('now.temp')).toBeTruthy();
    expect(v.forecast).toMatchObject({ hours: [], days: [] });
    expect(v.forecastStatus).toBe('Loading forecast');
    delay.finish(feed());
    await round;
    expect(s.values(a, now).forecast?.hours[0].tempF).toBe(41);
    expect(s.values(a, now).forecastStatus).toBeNull();
  });

  it('shows available hours while the daily forecast is still updating', async () => {
    const delay = deferred();
    const a = at(meridian);
    const s = start(async url => /\/forecast(?:\?|$)/.test(url) ? delay.pending : fixture(url));
    const hourly = new Promise<void>(resolve => s.onChange(() => {
      if (s.values(a, now).forecast?.hours.length) resolve();
    }));
    const round = s.load(a, now);
    await hourly;
    expect(s.values(a, now).forecast?.days).toEqual([]);
    expect(s.values(a, now).forecastStatus).toBe('Updating forecast');
    delay.finish(feed());
    await round;
    expect(s.values(a, now).forecastStatus).toBeNull();
  });

  it('does not label fresh forecasts as saved when only the observation fell back', async () => {
    let stale = false;
    const a = at(meridian);
    const s = start(async url => stale && url.includes('/latest') ? obs('KSEA') : fixture(url));
    await s.load(a, now);
    stale = true;
    s.selectPlace(meridian);
    await s.load(a, now + 1);
    const v = s.values(a, now + 1);
    expect(v.weather).toMatchObject({ observationCached: true, hourlyCached: false, dailyCached: false });
    expect(v.forecastStatus).toBeNull();
  });

  it('delivers real periods before alerts or station history; preserves gaps, zero and station time', async () => {
    const delay = deferred();
    const calls: string[] = [];
    const s = start(async url => {
      calls.push(url);
      return url.includes('/alerts/') || url.includes('?limit') ? delay.pending : fixture(url);
    });
    const a = at(meridian);
    const changed = new Promise<void>(resolve => s.onChange(() => {
      const v = s.values(a, now);
      if (v.forecast?.hours.length && v.weather?.station) resolve();
    }));
    const round = s.load(a, now);
    await changed;
    expect(s.values(a, now).forecastStatus).toBeNull();
    const v = s.values(a, now);
    expect(calls[0]).toBe(pointAddress(meridian.latitude, meridian.longitude));
    expect(v.weather).toMatchObject({ zone: 'America/Boise', observedMs: now, station: 'KBOI', cached: false, refreshing: true });
    expect(v.forecast?.hours.map(h => [h.label, h.pop, h.detail])).toEqual([['12 PM', 0, 'Dry and clear.'], ['2 PM', 0, 'Dry and clear.']]);
    expect(v.forecast?.hours[0].wind).toBeNull();
    delay.finish({ features: [] });
    await round;
    expect(s.values(a, now).weather?.refreshing).toBe(false);
  });

  it('starts a new city without waiting, even on reversal, and ignores a late older generation', async () => {
    const delay = deferred();
    let first = true;
    const s = start(async url => {
      if (first && url.includes('/points/')) { first = false; return delay.pending; }
      return fixture(url);
    });
    const old = s.load(at(meridian), now);
    s.selectPlace(boise);
    await s.load(at(boise), now);
    expect(s.values(at(boise), now).forecast?.hours[0].tempF).toBe(61);
    expect(s.values(at(meridian), now).forecast).toBeUndefined();
    s.selectPlace(meridian);
    await s.load(at(meridian), now);
    delay.finish(point(3));
    await old;
    expect(s.values(at(meridian), now).forecast?.hours[0].tempF).toBe(41);
  });

  it('retains a usable cached hour through failure and replaces it progressively on recovery', async () => {
    const replies = memory();
    const a = at(meridian);
    await start(fixture, { replies }).load(a, now);
    let online = false;
    const s = start(async url => url.endsWith('/hourly') ? feed(55) : fixture(url), { replies, online: () => online });
    await s.load(a, now);
    expect(s.values(a, now)).toMatchObject({ state: 'offline', weather: { cached: true, hourlyCached: true } });
    expect(s.values(a, now).forecast?.hours[0].tempF).toBe(41);
    online = true;
    s.values(a, now + 1);
    await s.load(a, now + 1);
    expect(s.values(a, now + 1).forecast?.hours[0].tempF).toBe(55);
    expect(s.values(a, now + 1).weather?.cached).toBe(false);
  });

  it('never uses another GPS fix under the same id', async () => {
    const replies = memory();
    const here = { ...meridian, id: 'here', isCurrent: true };
    await start(fixture, { replies, livePlaces: [here] }).load(at(here), now);
    const s = start(async () => null, { replies, livePlaces: [{ ...here, longitude: -120 }] });
    await s.load(at(here), now);
    expect(s.values(at(here), now).forecast?.hours.length ?? 0).toBe(0);
    expect(s.values(at(here), now).get('now.temp')).toBeUndefined();
  });

  it('finishes local refresh even if neither regional metadata nor warnings answer', async () => {
    const delay = deferred();
    const s = start(async url => url.includes('github.io') || url.includes('/alerts/') ? delay.pending : fixture(url),
      { outsideBytes: async () => null });
    const a = at(meridian);
    await s.load(a, now);
    const v = s.values(a, now);
    expect(v.weather).toMatchObject({ refreshing: false, cached: false, station: 'KBOI' });
    expect(v.forecast?.hours).toHaveLength(2);
    delay.finish(null);
  });

  it('rejects a mismatched observation, authored daily data and expired hourly data independently', async () => {
    const s = start(async url => url.endsWith('/latest') ? obs('KSEA') : url.endsWith('/forecast') ? { ...feed(), authored: true } :
      url.endsWith('/hourly') ? feed(30, now - 25 * 3600000) : fixture(url));
    await s.load(at(meridian), now);
    const v = s.values(at(meridian), now);
    expect(v.weather?.station).toBeNull();
    expect(v.forecast).toMatchObject({ hours: [], days: [] });
    expect(v.forecastStatus).toBeNull();
  });

  it('reports unsupported coverage instead of silently changing place', async () => {
    const s = start(fixture, { answer: async () => ({ status: 404, body: null }) });
    await s.load(at(meridian), now);
    expect(s.values(at(meridian), now).state).toBe('outside-us');
    expect(s.values(at(meridian), now).forecastStatus).toBeNull();
  });

  it('drops an expired bulletin immediately, even inside the same minute', async () => {
    const warning = {
      geometry: { type: 'Polygon', coordinates: [[[-117, 43], [-116, 43], [-116, 44], [-117, 44], [-117, 43]]] },
      properties: {
        id: 'warning', event: 'Tornado Warning', sent: iso(now - 1000), expires: iso(now + 8000), ends: iso(now + 3600000),
        parameters: { VTEC: ['/O.NEW.KBOI.TO.W.0001.261221T1810Z-261221T1910Z/'] },
      },
    };
    const s = start(async url => url.includes('/alerts/') ? { features: [warning] } : fixture(url));
    const a = at(meridian);
    await s.load(a, now);
    expect(s.values(a, now).get('place.warning')?.raw).toBe('Tornado Warning');
    expect(s.values(a, now + 8000).get('place.warning')).toBeUndefined();
    expect(s.values(a, now + 8000).count('storm')).toBe(0);
  });

  it('identifies each fallback independently on a partial refresh', async () => {
    let fail = false;
    const s = start(async url => fail && url.endsWith('/hourly') ? { properties: { periods: [] } } :
      fail && url.endsWith('/latest') ? obs('KSEA') : fixture(url));
    const a = at(meridian);
    await s.load(a, now);
    fail = true;
    s.selectPlace(meridian);
    await s.load(a, now + 1);
    expect(s.values(a, now + 1).weather).toMatchObject({
      observationCached: true, hourlyCached: true, dailyCached: false, station: 'KBOI',
    });
    expect(s.values(a, now + 1).forecast?.hours[0].tempF).toBe(41);
    expect(s.values(a, now + 1).forecastStatus).toBe('Saved forecast');
  });

  it('reads the Nampa NWS recording through the visitor path, without network calls', async () => {
    const manifest = await fromDisk(join(RECORDED, 'manifest.json')) as { files: { address: string; path: string }[]; instant: string };
    const place = { id: 'here', isCurrent: true, latitude: 43.5407, longitude: -116.5635, name: null, state: null };
    const instant = Date.parse(manifest.instant);
    const s = start(async url => {
      const file = manifest.files.find(f => f.address === url);
      return file ? fromDisk(join(RECORDED, file.path)) : null;
    }, { livePlaces: [place] });
    const a = at(place);
    await s.load(a, instant);
    const v = s.values(a, instant);
    expect(v.get('place.name')?.text).toBe('Nampa');
    expect(v.weather?.station).toBeTruthy();
    expect(v.forecast?.hours).toHaveLength(48);
    expect(v.forecast?.days.length).toBeGreaterThanOrEqual(6);
    expect(s.utcOffsetMinutes(place.id, instant)).toBe(-420);
  });
});
