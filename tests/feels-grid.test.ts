// THE FORECAST'S FEELS LIKE BESIDE A READING (fault row 606; src/data/values.ts, `FEELS_GRID_WITHIN_F`).
// SEEN from the sources, Dec 13, 2026, 9:49 AM MT: Adak 19° with "Feels like 30°" in a calm, Jacksonville 67° with 72°.
// A station that sends neither a heat index nor a wind chill left feels like to the forecast's grid, which is worked
// from the temperature the forecast expected for the hour, not from the reading. The lead's ruling D1208: the grid's
// is shown only when the grid's own temperature for the hour is within 2 degrees of the reading shown; otherwise the
// words and the number are hidden together. It is never moved towards the temperature.
import { beforeAll, describe, expect, it } from 'vitest';
import { setValues, type RawSet } from '../src/data/load';
import { layerAt, parseGrid } from '../src/data/parse';
import * as u from '../src/data/units';
import { FEELS_GRID_WITHIN_F, type PlaceValues } from '../src/data/values';
import { join } from 'node:path';
import { RECORDED, diskSet } from './dataSet';

let raw: RawSet;
let gridTempF: number;
let gridFeelsF: number;
beforeAll(async () => {
  raw = await diskSet(RECORDED);
  const grid = parseGrid(raw.files['grid/denver-co.json']);
  const instant = Date.parse((raw.manifest as { instant: string }).instant);
  gridTempF = u.roundTemp(u.toFahrenheit(layerAt(grid, 'temperature', instant)!)!);
  gridFeelsF = u.roundTemp(u.toFahrenheit(layerAt(grid, 'apparentTemperature', instant)!)!);
});

const STATIONS = ['KBJC', 'KBKF', 'KAPA', 'KEIK'];
type Reply = { properties: Record<string, { value: number | null } | undefined> };
type List = { features: Reply[] };
const copyOf = <T>(x: unknown): T => JSON.parse(JSON.stringify(x)) as T;
const celsius = (f: number): number => ((f - 32) * 5) / 9;
/** Denver on the recorded day, its stations reading `tempF` (null: no temperature) and sending a wind chill of `chillF` or none. */
const denver = (tempF: number | null, chillF: number | null = null): PlaceValues => denverOf({ ...raw.files }, tempF, chillF);
const denverOf = (files: RawSet['files'], tempF: number | null, chillF: number | null = null): PlaceValues => {
  const set = (p: Reply['properties']): void => {
    if (p.temperature) p.temperature.value = tempF === null ? null : celsius(tempF);
    // A record with no temperature is read from its raw text (the airport's own message): that is taken away too.
    if (tempF === null) (p as Record<string, unknown>).rawMessage = '';
    if (p.heatIndex) p.heatIndex.value = null;
    if (p.windChill) p.windChill.value = chillF === null ? null : celsius(chillF);
  };
  for (const id of STATIONS) {
    const one = copyOf<Reply>(files[`obs/${id}.json`]);
    set(one.properties);
    files[`obs/${id}.json`] = one;
    const list = copyOf<List>(files[`obslist/${id}.json`]);
    for (const row of list.features) set(row.properties);
    files[`obslist/${id}.json`] = list;
  }
  return setValues({ manifest: raw.manifest, files }, 'recorded').places[0]!;
};

describe('the forecast\'s feels like beside a reading', () => {
  it('the width is 2 degrees, and the grid of the recorded day gives a temperature and a feels like for the hour', () => {
    expect(FEELS_GRID_WITHIN_F).toBe(2);
    expect(Number.isFinite(gridTempF)).toBe(true);
    expect(Number.isFinite(gridFeelsF)).toBe(true);
  });
  it('a station\'s own wind chill is shown as it stands, however far the reading is from the forecast', () => {
    const d = denver(gridTempF + 12, gridTempF + 7);
    expect(d.values['now.temp']?.text).toBe(u.writeTemp(gridTempF + 12));
    expect(d.values['now.feels']?.text).toBe(u.writeTemp(gridTempF + 7));
  });
  it('no index from the station and a reading within 2 degrees of the grid\'s temperature: the grid\'s feels like, unchanged', () => {
    // The recorded hour's own grid has no chill (35° felt as 35°): this one is given a chill of 3 °C to carry.
    const grid = copyOf<{ properties: Record<string, { values: { value: number }[] }> }>(raw.files['grid/denver-co.json']);
    for (const row of grid.properties.apparentTemperature!.values) row.value -= 3;
    const instant = Date.parse((raw.manifest as { instant: string }).instant);
    const chilledF = u.roundTemp(u.toFahrenheit(layerAt(parseGrid(grid), 'apparentTemperature', instant)!)!);
    expect(chilledF).toBeLessThan(gridTempF);
    for (const off of [-2, -1, 0, 1, 2]) {
      const d = denverOf({ ...raw.files, 'grid/denver-co.json': grid }, gridTempF + off);
      expect(d.values['now.temp']?.text, `${off}`).toBe(u.writeTemp(gridTempF + off));
      expect(d.values['now.feels']?.text, `${off}`).toBe(u.writeTemp(chilledF));
    }
  });
  it('no index from the station and a reading 3 degrees or more from the grid\'s temperature: feels like is hidden, the temperature stays', () => {
    for (const off of [-11, -3, 3, 5, 11]) {
      const d = denver(gridTempF + off);
      expect(d.values['now.temp']?.text, `${off}`).toBe(u.writeTemp(gridTempF + off));
      expect(d.values['now.feels'], `${off}`).toBeUndefined();
    }
  });
  it('no reading shown: no feels like either', () => {
    const d = denver(null);
    expect(d.values['now.temp']).toBeUndefined();
    expect(d.values['now.feels']).toBeUndefined();
  });
  it('a grid whose feels like only repeats its own temperature says nothing of how it feels: hidden beside a reading that differs, shown where the three are one number', () => {
    // SEEN from the sources, Dec 15, 2026, 6:22 PM MT: Culver City 70° with "Feels like 68°", Baraboo 21° with 22° in a calm.
    const grid = copyOf<{ properties: Record<string, { values: unknown[] }> }>(raw.files['grid/denver-co.json']);
    grid.properties.apparentTemperature!.values = copyOf(grid.properties.temperature!.values);
    const flat = (off: number): PlaceValues => {
      const files = { ...raw.files, 'grid/denver-co.json': grid };
      return denverOf(files, gridTempF + off);
    };
    for (const off of [-2, -1, 1, 2]) {
      const d = flat(off);
      expect(d.values['now.temp']?.text, `${off}`).toBe(u.writeTemp(gridTempF + off));
      expect(d.values['now.feels'], `${off}`).toBeUndefined();
    }
    expect(flat(0).values['now.feels']?.text).toBe(u.writeTemp(gridTempF));
    // A station's own wind chill is still shown as it stands.
    expect(denverOf({ ...raw.files, 'grid/denver-co.json': grid }, gridTempF + 1, gridTempF - 6).values['now.feels']?.text).toBe(u.writeTemp(gridTempF - 6));
  });
  it('hidden on the recorded day 20261205T0639Z: New York (55° beside a forecast of feels like 58°) and Atlanta (66° beside a forecast of 67° that felt like 67°); Denver, Nampa and Seattle keep theirs', () => {
    const day = setValues(raw, 'recorded');
    expect(day.places.map((p) => `${p.id} ${p.values['now.temp']?.text} ${p.values['now.feels']?.text}`)).toEqual(['denver-co 36° 32°', 'nampa-id 37° 28°', 'seattle-wa 48° 47°', 'atlanta-ga 66° undefined', 'new-york-ny 55° undefined']);
  });
  it('hidden on the recorded night 20261206T0001Z: Seattle (50°, the forecast said feels like 47°) and New York (64°, the forecast said 61°)', async () => {
    const night = setValues(await diskSet(join(RECORDED, '..', '20261206T0001Z')), 'recorded');
    expect(night.places.map((p) => `${p.id} ${p.values['now.temp']?.text} ${p.values['now.feels']?.text}`)).toEqual(['denver-co 34° 29°', 'nampa-id 46° 41°', 'seattle-wa 50° undefined', 'atlanta-ga 72° 71°', 'new-york-ny 64° undefined']);
  });
});
