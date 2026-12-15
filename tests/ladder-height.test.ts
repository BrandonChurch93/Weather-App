// THE LADDER WALKS THE STATIONS AT THE PLACE'S HEIGHT FIRST (fault row 607; src/data/values.ts, `ladderOrder`).
// The lead's ruling D1216: "The ladder walks first the stations of its four that stand within 1,500 ft of the place's
// height (the station's own height against the forecast grid's height for the place), in the list's order, and then
// the others in the list's order; no value is hidden for height, and with no height on either side the list's order
// stands." The fixture is what the weather service sent for six places on Dec 13, 2026, 10:29 AM MT
// (tests/fixtures/ladder-height.json: the forecast grid's height, the first four stations of the list with their
// heights, and the latest record of each).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { setValues, type RawSet } from '../src/data/load';
import { LADDER_HEIGHT_FT, ladderOrder, type PlaceValues } from '../src/data/values';
import { RECORDED, diskSet } from './dataSet';

interface Row { id: string; latitude: number; longitude: number; elevationM: number | null; temperatureC: number | null; rawMessage: string | null }
interface Place { id: string; gridElevationM: number; stations: Row[] }
const fixtureOf = (name: string): { places: Place[] } => JSON.parse(readFileSync(join(__dirname, 'fixtures', name), 'utf8')) as { places: Place[] };
// Two more places, as the weather service sent them on Dec 14, 2026, 3:59 PM MT (tests/fixtures/ladder-middle.json): the middle height of the four, D1867.
const fixture = { places: [...fixtureOf('ladder-height.json').places, ...fixtureOf('ladder-middle.json').places] };
const placeOf = (id: string): Place => fixture.places.find((p) => p.id === id)!;
const feet = (m: number): number => Math.round(m / 0.3048);
const order = (id: string, placeM: number | null = placeOf(id).gridElevationM): string =>
  ladderOrder(placeOf(id).stations.map((s) => ({ id: s.id, elevation: s.elevationM === null ? null : { value: s.elevationM, unit: 'wmoUnit:m' } })), placeM).map((s) => s.id).join(' ');

let raw: RawSet;
beforeAll(async () => {
  raw = await diskSet(RECORDED);
});
const copyOf = <T>(x: unknown): T => JSON.parse(JSON.stringify(x)) as T;
type Feature = { id?: string; geometry: { coordinates: number[] }; properties: Record<string, unknown> };
/** The recorded Denver day with the place's four stations, their heights and their latest records in Denver's place, under the place's grid height (or none). */
const read = (id: string, height: 'grid' | 'none' = 'grid'): PlaceValues => {
  const place = placeOf(id);
  const files = { ...raw.files };
  const list = copyOf<{ features: Feature[] }>(files['stations/denver-co.json']);
  const shape = list.features[0]!;
  list.features = place.stations.map((s) => {
    const f = copyOf<Feature>(shape);
    f.geometry.coordinates = [s.longitude, s.latitude];
    f.properties.stationIdentifier = s.id;
    f.properties.elevation = s.elevationM === null ? null : { unitCode: 'wmoUnit:m', value: s.elevationM };
    return f;
  });
  files['stations/denver-co.json'] = list;
  for (const s of place.stations) {
    const one = copyOf<Feature>(files['obs/KBJC.json']);
    (one.properties.temperature as { value: number | null }).value = s.temperatureC;
    // The record's own report is read only at the record's minute (src/data/metar.ts): its time group is set to the frame's.
    const at = new Date(String(one.properties.timestamp));
    const two = (n: number): string => String(100 + n).slice(1);
    one.properties.rawMessage = (s.rawMessage ?? '').replace(/ \d{6}Z /, ` ${two(at.getUTCDate())}${two(at.getUTCHours())}${two(at.getUTCMinutes())}Z `);
    files[`obs/${s.id}.json`] = one;
  }
  for (const name of ['hourly/denver-co.json', 'forecast/denver-co.json']) {
    const reply = copyOf<{ properties: Record<string, unknown> }>(files[name]);
    reply.properties.elevation = height === 'grid' ? { unitCode: 'wmoUnit:m', value: place.gridElevationM } : null;
    files[name] = reply;
  }
  return setValues({ manifest: raw.manifest, files }, 'recorded').places[0]!;
};
const temp = (d: PlaceValues): string => `${d.values['now.temp']?.station} ${d.values['now.temp']?.text}`;

describe('the ladder walks the stations at the place\'s height first', () => {
  it('the width is 1,500 ft', () => {
    expect(LADDER_HEIGHT_FT).toBe(1500);
  });
  it('the heights as the weather service sent them', () => {
    expect(fixtureOf('ladder-height.json').places.map((p) => `${p.id} ${feet(p.gridElevationM)}: ${p.stations.map((s) => `${s.id} ${feet(s.elevationM!)}`).join(', ')}`)).toEqual([
      'honokaa-hi 755: PHSF 6138, PHTO 36, PHKO 43, PHOG 52',
      'north-lakeport-ca 1375: HGLC1 4807, COWC1 3355, KUKI 597, KELC1 2163',
      'escudilla-bonita-nm 7385: KSJN 5732, KSAD 3176, KGNT 6522, KGUP 6460',
      'upper-bear-creek-co 7612: KBJC 5551, KBDU 5288, KAPA 5869, KEIK 5085',
      'primrose-ak 3225: PAWD 30, PATO 95, PASX 108, PANC 144',
      'ryan-park-wy 8399: KSAA 6987, KLAR 7270, KRWL 6772, KDWX 6467',
    ]);
  });
  it('mended, Honokaa (755 ft): Bradshaw in the saddle at 6,138 ft goes last, and the place reads Hilo (69°, from its own report), not Bradshaw (44°)', () => {
    expect(order('honokaa-hi')).toBe('PHTO PHKO PHOG PHSF');
    expect(temp(read('honokaa-hi'))).toBe('PHTO 69°');
    expect(temp(read('honokaa-hi', 'none'))).toBe('PHSF 44°');
  });
  it('mended, North Lakeport (1,375 ft): the ridge stations at 4,807 and 3,355 ft go behind Ukiah\'s airport (34°, the ridge read 54°) and the fourth', () => {
    expect(order('north-lakeport-ca')).toBe('KUKI KELC1 HGLC1 COWC1');
    expect(temp(read('north-lakeport-ca'))).toBe('KUKI 34°');
    expect(temp(read('north-lakeport-ca', 'none'))).toBe('HGLC1 54°');
  });
  it('mended, Escudilla Bonita (7,385 ft): Grants and Gallup near its height go before St Johns, 1,653 ft below it', () => {
    expect(order('escudilla-bonita-nm')).toBe('KGNT KGUP KSJN KSAD');
    expect(temp(read('escudilla-bonita-nm'))).toBe('KGNT 25°');
  });
  it('left, Upper Bear Creek (7,612 ft): none of its four (Denver\'s airports, 5,085 to 5,869 ft) stands near its height, so the list\'s order stands and nothing is hidden', () => {
    expect(order('upper-bear-creek-co')).toBe('KBJC KBDU KAPA KEIK');
    expect(temp(read('upper-bear-creek-co'))).toBe('KBJC 28°');
  });
  it('left, Primrose (3,225 ft): none of its four (30 to 144 ft) stands near its height, so the list\'s order stands and nothing is hidden', () => {
    expect(order('primrose-ak')).toBe('PAWD PATO PASX PANC');
    expect(temp(read('primrose-ak'))).toBe('PAWD 32°');
  });
  it('left, Ryan Park (8,399 ft): its first station, Saratoga at 6,987 ft, is 1,412 ft below it and inside the width, so it is still walked first', () => {
    expect(order('ryan-park-wy')).toBe('KSAA KLAR KRWL KDWX');
    expect(temp(read('ryan-park-wy'))).toBe('KSAA 18°');
  });
  it('Anaheim CA (597 ft): the hill station FRCC1 at 1,781 ft is inside the width but 1,540 ft over the middle height of the four, and the three city stations stand near both the place and the middle, so the city station G4237 is walked first (D1867)', () => {
    expect(feet(placeOf('anaheim-ca').gridElevationM)).toBe(597);
    expect(order('anaheim-ca')).toBe('G4237 F0063 F0058 FRCC1');
    expect(temp(read('anaheim-ca'))).toBe('G4237 75°');
  });
  it('Angwin CA (1,759 ft): the hill station HWKC1 at 2,024 ft is 1,844 ft over the middle of the four, but no other station stands near both the place and the middle, so HWKC1 stays first (D1867, the guard)', () => {
    expect(feet(placeOf('angwin-ca').gridElevationM)).toBe(1759);
    expect(order('angwin-ca')).toBe('HWKC1 KSTS AR323 KAPC');
    expect(temp(read('angwin-ca'))).toBe('HWKC1 66°');
  });
  it('North Lakeport again (D1867, the guard): the middle of its four is 2,759 ft and one station alone (KELC1) stands near both it and the place, which is not enough, so Ukiah\'s airport stays first', () => {
    expect(order('north-lakeport-ca')).toBe('KUKI KELC1 HGLC1 COWC1');
  });
  it('no height on either side: the list\'s order stands; a station that states no height keeps its place', () => {
    expect(order('honokaa-hi', null)).toBe('PHSF PHTO PHKO PHOG');
    expect(ladderOrder([{ id: 'A', elevation: null }, { id: 'B', elevation: { value: 3000, unit: 'wmoUnit:m' } }, { id: 'C', elevation: { value: 10, unit: 'wmoUnit:m' } }], 0).map((s) => s.id)).toEqual(['A', 'C', 'B']);
  });
});
