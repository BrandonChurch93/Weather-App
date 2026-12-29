// THE PRESSURE STATION (src/data/values.ts, `pressureStation`).
// SEEN from the sources, Dec 13, 2026, 10:05 AM MT, Castaic, California: the four nearest stations are fire weather
// stations with no barometer, so the Live Pressure page stood with its title and its gauge and nothing else. Held here:
// where none of the ladder's four stations is an airport's (an id of four letters), the nearest airport's station
// further down the same list, within 50 miles, is asked too, and gives the pressure alone. A place whose four hold an
// airport's station asks what it asked before and shows what it showed before.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { CALLS_A_PLACE, SKIES_A_PLACE } from '../src/data/load';
import { createSource, type SourceValues } from '../src/data/source';
import { LADDER_STATIONS, PRESSURE_STATION_MILES, askedStations, pressureStation } from '../src/data/values';
import { RECORDED } from './dataSet';

const config = loadConfig();
const address = parseAddress('/', config);
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const denver = manifest.places.filter((p) => p.id === 'denver-co');
const recorded = (file: string): unknown => JSON.parse(readFileSync(join(RECORDED, file), 'utf8'));
const STATIONS_ADDRESS = manifest.files.find((f) => f.path === 'stations/denver-co.json')!.address;
interface Reading { properties: { timestamp: string; temperature: { value: number | null }; barometricPressure: { value: number | null }; seaLevelPressure: { value: number | null } } }
interface StationRow { geometry: { coordinates: [number, number] }; properties: { stationIdentifier: string } }

const MINUTE = 60 * 1000;
const NOW = Date.parse('2026-12-05T06:39:00Z');
const SHOWN = NOW - 5 * MINUTE;
/** Denver's nearest station's recorded reading, moved to so many minutes before the page's clock, with a barometer or without. An airport's reads 10 °C, 50°. */
const reading = (minutesBack: number, pressurePa: number | null, airport = false): Reading => {
  const one = recorded('obs/KBJC.json') as Reading;
  if (airport) one.properties.temperature.value = 10;
  one.properties.timestamp = new Date(SHOWN - minutesBack * MINUTE).toISOString().replace('.000Z', '+00:00');
  one.properties.barometricPressure.value = pressurePa;
  one.properties.seaLevelPressure.value = null;
  return one;
};
const listOf = (steps: readonly Reading[]): unknown => ({ ...(recorded('obslist/KBJC.json') as object), features: steps });
const FIRE = ['DLVC1', 'SAUC1', 'WMSC1', 'TCLC1'];
/** Denver's list of stations with its first four named as fire weather stations, one more of them, and then the airport's `milesNorth` of the first. */
const listed = (first: readonly string[], milesNorth: number): unknown => {
  const list = recorded('stations/denver-co.json') as { features: StationRow[] };
  const row = (id: string, north: number): StationRow => {
    const one = JSON.parse(JSON.stringify(list.features[0])) as StationRow;
    one.properties.stationIdentifier = id;
    one.geometry.coordinates = [one.geometry.coordinates[0], one.geometry.coordinates[1] + north / 69.05];
    return one;
  };
  return { ...list, features: [...first.map((id) => row(id, 0)), row('WTPC1', 0), row('KSDB', milesNorth), row('KVNY', milesNorth + 2)] };
};

/** A Live page of Denver whose stations are `stations`; a fire weather station sends no pressure, an airport's sends 101360 Pa. */
function page(stations: unknown, airportPa: number | null = 101360) {
  const called: string[] = [];
  const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, Math.min(ms, 1)));
  const outside = async (asked: string): Promise<unknown | null> => {
    called.push(asked);
    if (asked === STATIONS_ADDRESS) return stations;
    const station = /\/stations\/([A-Z0-9]+)\/observations/.exec(asked)?.[1];
    if (station !== undefined) {
      const airport = /^[A-Z]{4}$/.test(station);
      const pa = airport ? airportPa : null;
      if (asked.endsWith('/latest')) return reading(0, pa, airport);
      if (asked.includes('?start=')) return null;
      return listOf(Array.from({ length: 12 }, (_, i) => reading(i * 20, pa === null ? null : pa - i * 20, airport)));
    }
    const file = byAddress.get(asked);
    return file ? recorded(file) : null;
  };
  const source = createSource(config, address, { outside, wait, livePlaces: denver });
  const read = async (): Promise<SourceValues> => {
    source.values(address, NOW);
    await source.load(address, NOW);
    for (let i = 0; i < 200; i += 1) await Promise.resolve();
    return source.values(address, NOW);
  };
  const readings = (): string[] => [...new Set(called.map((asked) => /\/stations\/([A-Z0-9]+)\/observations/.exec(asked)?.[1]).filter((id): id is string => id !== undefined))];
  return { called, read, readings };
}

const at = (id: string, miles: number | null) => ({ id, latitude: miles === null ? null : 34.4 + miles / 69.05, longitude: miles === null ? null : -118.6 });

describe('the pressure station of a list of stations', () => {
  it('four fire weather stations, an airport ninth in the list and 18.5 miles off: that airport', () => {
    const list = [at('DLVC1', 0), at('SAUC1', 3), at('WMSC1', 4), at('TCLC1', 5), at('WTPC1', 6), at('PU', 9), at('CNIC1', 12), at('SV', 14), at('GMTC1', 15), at('KSDB', 18.5), at('KVNY', 20.5)];
    expect(pressureStation(list)?.id).toBe('KSDB');
    expect(askedStations(list).map((s) => s.id)).toEqual(['DLVC1', 'SAUC1', 'WMSC1', 'TCLC1', 'KSDB']);
  });
  it('an airport among the four: none, whether or not it has a barometer; the stations asked are the four', () => {
    const list = [at('DLVC1', 0), at('KBJC', 3), at('WMSC1', 4), at('TCLC1', 5), at('KSDB', 18.5)];
    expect(pressureStation(list)).toBeNull();
    expect(askedStations(list).map((s) => s.id)).toEqual(['DLVC1', 'KBJC', 'WMSC1', 'TCLC1']);
  });
  it('the nearest airport further than the reach, or with no position, or no list: none', () => {
    expect(PRESSURE_STATION_MILES).toBe(50);
    expect(pressureStation([at('A1', 0), at('A2', 1), at('A3', 2), at('A4', 3), at('KFAR', 51)])).toBeNull();
    expect(pressureStation([at('A1', 0), at('A2', 1), at('A3', 2), at('A4', 3), at('KNOT', null), at('KNER', 49)])?.id).toBe('KNER');
    expect(pressureStation([at('A1', null), at('A2', 1), at('A3', 2), at('A4', 3), at('KNER', 9)])).toBeNull();
    expect(pressureStation([])).toBeNull();
    expect(pressureStation(null)).toBeNull();
    expect(askedStations(null)).toEqual([]);
  });
  it('every list of stations the site ships holds an airport in its four: no shipped day asks or shows anything new', () => {
    const lists = manifest.files.filter((f) => f.path.startsWith('stations/'));
    expect(lists.length).toBeGreaterThan(0);
    for (const file of lists) {
      const rows = (recorded(file.path) as { features: StationRow[] }).features.map((f) => ({ id: f.properties.stationIdentifier, latitude: f.geometry.coordinates[1], longitude: f.geometry.coordinates[0] }));
      expect(pressureStation(rows), file.path).toBeNull();
    }
  });
});

describe('a Live page whose four stations have no barometer', () => {
  it('Denver as recorded asks its four stations and nothing more', async () => {
    const p = page(recorded('stations/denver-co.json'));
    await p.read();
    expect(p.readings().length).toBe(LADDER_STATIONS);
    // POINT, STATIONS, GRID, HOURLY, FORECAST, OBS and OBSLIST of 4 stations, and ALERTS; and the first station's newest
    // record by its own time, for it says no sky as recorded (src/data/load.ts, `skyAsk`, Dec 29, 2026).
    expect(p.called.length).toBe(CALLS_A_PLACE + 1 + SKIES_A_PLACE);
  });
  it('four fire weather stations and an airport 18 miles off: two calls more, and the pressure is the airport\'s; every other reading is the first station\'s', async () => {
    const p = page(listed(FIRE, 18));
    const values = await p.read();
    expect(p.readings()).toEqual([...FIRE, 'KSDB']);
    expect(p.called.length).toBe(CALLS_A_PLACE + 1 + SKIES_A_PLACE + 2);
    expect(values.get('pres.value')?.text).toBe('29.93 in');
    expect(values.get('pres.past3')?.text).toBe('+0.05 in');
    // The airport's own temperature (50°) is not shown: every reading but the pressure is what the page reads with no airport asked.
    const without = await page(listed(FIRE, 60)).read();
    expect(values.get('now.temp')?.text).not.toBe('50°');
    for (const name of ['now.temp', 'now.feels', 'wind.speed', 'hum.value', 'hum.dew']) {
      expect(values.get(name)?.text, name).toBeDefined();
      expect(values.get(name)?.text, name).toBe(without.get(name)?.text);
    }
  });
  it('the airport 60 miles off is not asked, and the pressure is hidden as before', async () => {
    const p = page(listed(FIRE, 60));
    const values = await p.read();
    expect(p.readings()).toEqual(FIRE);
    expect(p.called.length).toBe(CALLS_A_PLACE + 1 + SKIES_A_PLACE);
    expect(values.get('pres.value')).toBeUndefined();
    expect(values.get('pres.trend')).toBeUndefined();
    expect(values.get('now.temp')?.text).toBeDefined();
  });
  it('an airport among the four that sends no pressure: nothing more is asked', async () => {
    const p = page(listed(['DLVC1', 'KAAA', 'WMSC1', 'TCLC1'], 18), null);
    const values = await p.read();
    expect(p.readings()).toEqual(['DLVC1', 'KAAA', 'WMSC1', 'TCLC1']);
    expect(values.get('pres.value')).toBeUndefined();
  });
});
