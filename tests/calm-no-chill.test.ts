// NO CHILL WITHOUT A WIND (a lab step on fault row 606; src/data/values.ts, `CHILL_FROM_MPH`).
// SEEN on Live, Dec 15, 2026, 3:26 PM MT at Hermantown, Minnesota: "14° Light snow, Feels like 7°" beside "WIND Calm".
// The station (KDLH) reported a calm and no wind chill; the 7° was the forecast grid's chill for the 6 mph it expected.
// The stations send a wind chill from a wind of 3 mph (SEEN the same hour: KSTC 19° at 3 mph, chill 14°). Held here on the replies of the recorded day 20261205T0639Z, Denver's
// stations set to a temperature beside the grid's and to a wind, the grid given a chill 9 degrees under its temperature.
import { beforeAll, describe, expect, it } from 'vitest';
import { setValues, type RawSet } from '../src/data/load';
import { layerAt, parseGrid } from '../src/data/parse';
import * as u from '../src/data/units';
import { CHILL_FROM_MPH, type PlaceValues } from '../src/data/values';
import { RECORDED, diskSet } from './dataSet';

let raw: RawSet;
let gridTempF: number;
beforeAll(async () => {
  raw = await diskSet(RECORDED);
  const grid = parseGrid(raw.files['grid/denver-co.json']);
  gridTempF = u.roundTemp(u.toFahrenheit(layerAt(grid, 'temperature', Date.parse((raw.manifest as { instant: string }).instant))!)!);
});

const STATIONS = ['KBJC', 'KBKF', 'KAPA', 'KEIK'];
type Reply = { properties: Record<string, { value: number | null } | undefined> };
type List = { features: Reply[] };
type GridFile = { properties: { apparentTemperature: { values: { value: number }[] }; temperature: { values: { value: number }[] } } };
const copyOf = <T>(x: unknown): T => JSON.parse(JSON.stringify(x)) as T;
const celsius = (f: number): number => ((f - 32) * 5) / 9;
/** Denver: its stations read the grid's temperature and a wind of `mph`; the grid's feels like stands `gridOff` degrees from its temperature. */
const denver = (mph: number, gridOff: number): PlaceValues => {
  const files = { ...raw.files };
  const set = (p: Reply['properties']): void => {
    if (p.temperature) p.temperature.value = celsius(gridTempF);
    if (p.heatIndex) p.heatIndex.value = null;
    if (p.windChill) p.windChill.value = null;
    if (p.windSpeed) p.windSpeed.value = mph * 1.609344;
    if (p.windGust) p.windGust.value = null;
  };
  for (const id of STATIONS) {
    const one = copyOf<Reply>(files[`obs/${id}.json`]);
    set(one.properties);
    files[`obs/${id}.json`] = one;
    const list = copyOf<List>(files[`obslist/${id}.json`]);
    for (const row of list.features) set(row.properties);
    files[`obslist/${id}.json`] = list;
  }
  const grid = copyOf<GridFile>(files['grid/denver-co.json']);
  grid.properties.apparentTemperature.values = grid.properties.temperature.values.map((span) => ({ ...span, value: span.value + (gridOff * 5) / 9 }));
  files['grid/denver-co.json'] = grid;
  return setValues({ manifest: raw.manifest, files }, 'recorded').places[0]!;
};

describe('the forecast\'s chill beside a wind that cannot chill', () => {
  it('the bound is 3 mph', () => {
    expect(CHILL_FROM_MPH).toBe(3);
  });
  it('a calm, 1 mph and 2 mph: the chill is hidden, the temperature and the wind stay', () => {
    for (const mph of [0, 1, 2]) {
      const d = denver(mph, -9);
      expect(d.values['now.temp']?.text, `${mph}`).toBe(u.writeTemp(gridTempF));
      expect(d.values['now.feels'], `${mph}`).toBeUndefined();
      expect(d.values['wind.speed'], `${mph}`).toBeDefined();
    }
    expect(denver(0, -9).values['wind.speed']?.short).toBe(u.CALM);
  });
  it('3 mph, 4 mph and 12 mph: the chill is shown as the grid gives it', () => {
    for (const mph of [3, 4, 12]) expect(denver(mph, -9).values['now.feels']?.text, `${mph}`).toBe(u.writeTemp(gridTempF - 9));
  });
  it('in a calm a feels like at or over the temperature is no chill and stays', () => {
    expect(denver(0, 0).values['now.feels']?.text).toBe(u.writeTemp(gridTempF));
    expect(denver(0, 4).values['now.feels']?.text).toBe(u.writeTemp(gridTempF + 4));
  });
});
