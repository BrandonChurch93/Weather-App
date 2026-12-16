// VISIBILITY FROM A STATION WITH A FOUR-CHARACTER NAME (a look, Dec 16, 2026; src/data/values.ts).
//   - SEEN on a Live page of Seattle, 4:26 AM MT: "Under 1 mi" from a road station (T144T) whose sensor never read
//     above 1,770 m in its last 500 records, while the airport beside it said 10 miles.
//   - The ladder is walked as before (fresh records of the four stations in order, then the newest record up to 12
//     hours old); only a station whose name has four characters gives a visibility.
import { describe, expect, it } from 'vitest';
import { parseObs, parseStations } from '../src/data/parse';
import { placeValues, type PlaceReplies } from '../src/data/values';

// 4:26 AM Mountain Standard Time, Wednesday, December 16, 2026.
const AT = Date.parse('2026-12-16T11:26:00Z');
const TUKWILA = { id: 'tukwila-wa', name: 'Tukwila', state: 'WA', latitude: 47.474, longitude: -122.261, isCurrent: false } as never;
const stations = (...ids: string[]) =>
  parseStations({ type: 'FeatureCollection', features: ids.map((id) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [-122.3, 47.45] }, properties: { stationIdentifier: id, name: id, elevation: { unitCode: 'wmoUnit:m', value: 100 }, timeZone: 'America/Los_Angeles' } })) });
const record = (id: string, minutesOld: number, metres: number | null) =>
  parseObs({ type: 'Feature', properties: { stationId: id, timestamp: new Date(AT - minutesOld * 60000).toISOString(), temperature: { unitCode: 'wmoUnit:degC', value: 4 }, visibility: { unitCode: 'wmoUnit:m', value: metres } } });
const read = (ids: string[], records: [string, number, number | null][]) => {
  const replies: PlaceReplies = { point: null, stations: stations(...ids), obs: Object.fromEntries(records.map(([id, old, m]) => [id, record(id, old, m)])), obsList: {}, hourly: null, forecast: null, grid: null };
  const got = placeValues({ instantMs: AT, place: TUKWILA, replies, alerts: null });
  const shown = got.values['hum.visibility'];
  return { text: shown?.text ?? null, station: shown?.station ?? null, stale: shown?.stale ?? null, air: got.values['air.visibility']?.raw ?? null, temp: got.values['now.temp']?.station ?? null };
};

describe('visibility is read from a station with a four-character name', () => {
  it('a road station first in the list is passed over for the airport behind it; the temperature stays the road station\'s', () => {
    const got = read(['T144T', 'KSEA'], [['T144T', 12, 1370], ['KSEA', 33, 16090]]);
    expect(got.text).toBe('10 mi');
    expect(got.station).toBe('KSEA');
    expect(got.stale).toBe(false);
    expect(got.temp).toBe('T144T');
  });
  it('a small airport whose name has a digit is read as before', () => {
    const got = read(['K21D', 'KSTP'], [['K21D', 20, 4020], ['KSTP', 33, 16090]]);
    expect(got.station).toBe('K21D');
    expect(got.air).toBeCloseTo(4020 / 1609.344, 3);
  });
  it('no airport among the stations: no visibility, and the far air gets no reading', () => {
    const got = read(['T144T', 'SEAW1'], [['T144T', 12, 1370], ['SEAW1', 20, 16090]]);
    expect(got.text).toBeNull();
    expect(got.air).toBeNull();
  });
  it('the airport\'s report late by more than 90 minutes: its last word stands, marked as old (step 3 of the ladder)', () => {
    const got = read(['T144T', 'KSEA'], [['T144T', 12, 1370], ['KSEA', 118, 16090]]);
    expect(got.text).toBe('10 mi');
    expect(got.station).toBe('KSEA');
    expect(got.stale).toBe(true);
  });
});
