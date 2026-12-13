// ONE READING PER LOAD (D1015 f). SEEN on a Live page of San Juan, Dec 13, 2026, 2:38 AM MT: Pressure read "30.06 in"
// and moments later "30.02 in, Updated 3:58 AM". MEASURED at the weather service that night: a station's records came
// and went between calls. A record a round before held stays in the station's list (src/data/load.ts, withRecordsSeen).
import { describe, expect, it } from 'vitest';
import { withRecordsSeen, type RawSet } from '../src/data/load';
import { parseObsList } from '../src/data/parse';

const NOW = Date.parse('2026-12-13T09:40:00Z');
const record = (stamp: string, pascals: number | null) => ({
  type: 'Feature',
  properties: { timestamp: stamp, stationId: 'TJSJ', barometricPressure: { unitCode: 'wmoUnit:Pa', value: pascals }, seaLevelPressure: { unitCode: 'wmoUnit:Pa', value: null } },
});
const set = (file: string, features: unknown[] | null): RawSet => ({ manifest: {}, files: { [file]: features === null ? null : { type: 'FeatureCollection', features } } });
const FILE = 'obslist/TJSJ.json';
const pressures = (raw: RawSet): [string, number | null][] =>
  parseObsList(raw.files[FILE]).map((o) => [new Date(o.time).toISOString().slice(11, 16), o.barometricPressure?.value ?? null]);

describe('one reading per load: a record seen stays in its station\'s list', () => {
  it('a record the next reply lacks is put back, newest first, and a newer record still comes in', () => {
    const before = set(FILE, [record('2026-12-13T07:58:00+00:00', 101660), record('2026-12-13T05:56:00+00:00', 101800)]);
    const fresh = set(FILE, [record('2026-12-13T08:56:00+00:00', 101700), record('2026-12-13T05:56:00+00:00', 101800)]);
    expect(withRecordsSeen(fresh, before, NOW)).toBe(1);
    expect(pressures(fresh)).toEqual([['08:56', 101700], ['07:58', 101660], ['05:56', 101800]]);
  });
  it('a record that came back without its pressure keeps the pressure it had; one that has a pressure is left as it is', () => {
    const before = set(FILE, [record('2026-12-13T07:58:00+00:00', 101660), record('2026-12-13T05:56:00+00:00', 101800)]);
    const fresh = set(FILE, [record('2026-12-13T07:58:00+00:00', null), record('2026-12-13T05:56:00+00:00', 101810)]);
    expect(withRecordsSeen(fresh, before, NOW)).toBe(1);
    expect(pressures(fresh)).toEqual([['07:58', 101660], ['05:56', 101810]]);
  });
  it('a record 12 hours old is not put back, and a reply that is whole is not touched', () => {
    const before = set(FILE, [record('2026-12-12T21:40:00+00:00', 101500), record('2026-12-13T07:58:00+00:00', 101660)]);
    const fresh = set(FILE, [record('2026-12-13T07:58:00+00:00', 101660)]);
    const same = fresh.files[FILE];
    expect(withRecordsSeen(fresh, before, NOW)).toBe(0);
    expect(fresh.files[FILE]).toBe(same);
  });
  it('no round before, a failed call, another kind of file: nothing is done and nothing is thrown', () => {
    const fresh = set(FILE, [record('2026-12-13T07:58:00+00:00', 101660)]);
    expect(withRecordsSeen(fresh, null, NOW)).toBe(0);
    expect(withRecordsSeen(set(FILE, null), set(FILE, [record('2026-12-13T07:58:00+00:00', 101660)]), NOW)).toBe(0);
    expect(withRecordsSeen(fresh, set(FILE, null), NOW)).toBe(0);
    expect(withRecordsSeen(set('obs/TJSJ.json', []), set('obs/TJSJ.json', [record('2026-12-13T07:58:00+00:00', 101660)]), NOW)).toBe(0);
    expect(withRecordsSeen(fresh, { manifest: {}, files: { [FILE]: { features: 'no list' } } }, NOW)).toBe(0);
  });
});
