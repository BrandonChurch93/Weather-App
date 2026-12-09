// Fault 173, `?time=HH:MM` (kit/spec/DATA.md 1.3): the date, the stamp, the hours' labels, the Map's bar and the
// sky's own times are written at the clock the address names, on the date of the set in view, and the weather stays
// the set's. At the set's own instant nothing is written otherwise than before.
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { setValues, type RawSet, type SetValues } from '../src/data/load';
import { createSource } from '../src/data/source';
import { kindFolder } from '../src/data/shipped';
import { readJson } from './helpers';
import { diskSet } from './dataSet';

const config = readJson<AppConfig>('config/showcase.json');
const HOUR_MS = 3600000;
/** 13:00 on the set's date is 9 hours before its own 10:00 PM. */
const BACK_MS = 9 * HOUR_MS;
/** The names the clock writes: every other name is the weather's and stays. An hour's icon is the clock's too: its sun or moon is the sky's at the hour its label names. */
const OF_THE_CLOCK = /^(place\.(date|time)|hour\[\d+\]\.(label|icon)|bar\[\d+\]\.label|sun\.|moon\.|tonight\.(summary|rain_ends)$)/;

let raw: RawSet;
let own: SetValues;
beforeAll(async () => {
  raw = await diskSet(join(__dirname, '..', kindFolder('thunderstorm')));
  own = setValues(raw, 'showcase');
});

async function through(path: string) {
  const address = parseAddress(path, config);
  const source = createSource(config, address);
  await source.load(address);
  const values = source.values(address, Date.parse(config.showcase.moment));
  return (name: string) => values.get(name as never);
}

describe('the clock `time=` names', () => {
  it('`?kind=thunderstorm` alone opens at 10:00 PM on June 18, 2026', async () => {
    const get = await through('/?mode=capture&kind=thunderstorm');
    expect(get('place.time')?.text).toBe('10:00 PM');
    expect(get('place.date')?.raw).toBe(20260618);
  });

  it('`?kind=thunderstorm&time=13:00` reads 1:00 PM on the same date with the same weather', async () => {
    const alone = await through('/?mode=capture&kind=thunderstorm');
    const get = await through('/?mode=capture&kind=thunderstorm&time=13:00');
    expect(get('place.time')?.text).toBe('1:00 PM');
    expect(get('place.date')?.raw).toBe(20260618);
    expect(get('place.date')?.text).toBe(alone('place.date')?.text);
    // The hour in progress, then the first listed (`listFrom`): the first whole hour after the clock.
    expect(get('hour[1].label')?.text).toBe('1 PM');
    expect(get('hour[2].label')?.text).toBe('2 PM');
    expect(get('bar[1].label')?.text).toBe('2 PM');
    const names = Object.keys(own.places[0]!.values).filter((name) => !OF_THE_CLOCK.test(name));
    expect(names.length).toBeGreaterThan(100);
    for (const name of names) expect(get(name), name).toEqual(alone(name));
  });

  it('at the set\'s own instant the clock writes what was written with none', () => {
    expect(setValues(raw, 'showcase', { clockMs: own.instantMs }).places).toEqual(own.places);
    const address = '/?mode=capture&kind=thunderstorm&time=22:00';
    return Promise.all([through(address), through('/?mode=capture&kind=thunderstorm')]).then(([timed, alone]) => {
      for (const name of Object.keys(own.places[0]!.values)) expect(timed(name), name).toEqual(alone(name));
    });
  });

  it('the hours keep their weather and are named from the clock; the bar and the stamp move with them', () => {
    const at = setValues(raw, 'showcase', { clockMs: own.instantMs - BACK_MS }).places[0]!;
    const was = own.places[0]!;
    expect(at.instantMs).toBe(was.instantMs);
    expect(at.kind).toBe(was.kind);
    expect(at.values['place.time']!.raw).toBe((was.values['place.time']!.raw as number) - BACK_MS);
    for (let k = 1; k < was.hourCount; k += 1) {
      expect(at.values[`hour[${k}].label`]!.raw, `hour ${k}`).toBe((was.values[`hour[${k}].label`]!.raw as number) - BACK_MS);
      expect(at.values[`hour[${k}].temp`], `hour ${k}`).toEqual(was.values[`hour[${k}].temp`]);
    }
    if (was.staleTime === null) expect(at.staleTime).toBeNull();
    else expect(at.staleTime!.raw).toBe((was.staleTime.raw as number) - BACK_MS);
    for (let k = 0; was.values[`bar[${k}].label`] !== undefined; k += 1) expect(at.values[`bar[${k}].label`]!.raw, `bar ${k}`).toBe((was.values[`bar[${k}].label`]!.raw as number) - BACK_MS);
  });

  it('the sun and the moon are the sky\'s own at the clock: the day\'s sunrise and sunset stay, the time until the next moves', () => {
    const at = setValues(raw, 'showcase', { clockMs: own.instantMs - BACK_MS }).places[0]!;
    const was = own.places[0]!;
    // At 1:00 PM the sun is up and its next event is the sunset of the same day; at 10:00 PM it was the next sunrise.
    expect(was.values['sun.next']!.raw).toBe('sunrise');
    expect(at.values['sun.next']!.raw).toBe('sunset');
    expect(at.values['sun.next_time']!.raw).toBeGreaterThan(own.instantMs - BACK_MS);
    expect(at.values['sun.next_time']!.raw).toBeLessThan(own.instantMs);
    expect(at.values['sun.until']!.raw).not.toBe(was.values['sun.until']!.raw);
    expect(at.values['moon.phase']).toBeDefined();
  });

  it('a recorded day and Live data keep their own instant', () => {
    expect(setValues(raw, 'showcase', { clockMs: null }).places).toEqual(own.places);
  });
});

// The fault of Dec 8, 2026 (the small icons' sheet, `view=now&kind=showers&time=23:00` and `time=20:30`, frame 630):
// under `time=` an hour kept the sun or the moon of the set's own hour while its label was the clock's, and NOW kept
// the set's. The clock that names an hour names its day or night (kit/spec/DATA.md 10.10: "the sun and moon follow,
// while the weather stays the set's"). Showers: I14 is the day's icon, I15 the night's.
describe('the sun or the moon of an icon follows the clock that names its hour', () => {
  const DAY = 'I14', NIGHT = 'I15', HOURS = 14;
  const read = async (query: string) => {
    const get = await through(`/?mode=capture&view=now&kind=showers${query}`);
    return { get, row: Array.from({ length: HOURS }, (_, k) => `${get(`hour[${k}].label`)?.text} ${get(`hour[${k}].icon`)?.raw}`) };
  };
  const hours = (names: readonly string[], icon: string): string[] => names.map((name) => `${name} ${icon}`);

  it('with no `time=` the set\'s own hours are as they were: the sun to 8 PM, the moon from 9 PM', async () => {
    const { get, row } = await read('');
    expect(get('now.icon')?.raw).toBe(DAY);
    expect(row).toEqual([`NOW ${DAY}`, ...hours(['1 PM', '2 PM', '3 PM', '4 PM', '5 PM', '6 PM', '7 PM', '8 PM'], DAY), ...hours(['9 PM', '10 PM', '11 PM', '12 AM', '1 AM'], NIGHT)]);
  });

  // BEFORE: `now.icon`, `now.condition` and `hour[0].icon` I14 (the sun at 11 PM). The kind is the set's and stays.
  it('`time=23:00`: NOW carries the moon and the kind stays showers', async () => {
    const { get } = await read('&time=23:00');
    expect(get('now.icon')?.raw).toBe(NIGHT);
    expect(get('hour[0].icon')?.raw).toBe(NIGHT);
    expect(get('now.condition')?.raw).toBe(NIGHT);
    expect(get('now.condition')?.text).toBe('Showers');
    expect(get('now.kind')?.raw).toBe('showers');
  });

  // BEFORE: 11 PM to 6 AM I14 (suns through the night); 7 AM to 11 AM I15 (moons in the morning).
  it('`time=23:00`: 11 PM to 5 AM carry the moon, 6 AM to 11 AM the sun', async () => {
    const { row } = await read('&time=23:00');
    expect(row.slice(1)).toEqual([...hours(['11 PM', '12 AM', '1 AM', '2 AM', '3 AM', '4 AM', '5 AM'], NIGHT), ...hours(['6 AM', '7 AM', '8 AM', '9 AM', '10 AM', '11 AM'], DAY)]);
  });

  // BEFORE: 8 PM to 3 AM I14; 4 AM to 8 AM I15. NOW was I14 and stays: at 8:30 PM on the set's date the sun is up.
  // The hours start at 9 PM, the whole hour nearest the clock (the bar's first; the ring's fault of Dec 8, 2026,
  // tests/values-ring-clock.test.ts): until then `hour[1]` was 8 PM, an hour behind the bar.
  it('`time=20:30`: NOW carries the sun, 9 PM to 5 AM the moon, 6 AM to 9 AM the sun', async () => {
    const { get, row } = await read('&time=20:30');
    expect(get('sun.next')?.raw).toBe('sunset');
    expect(get('now.icon')?.raw).toBe(DAY);
    expect(row).toEqual([`NOW ${DAY}`, ...hours(['9 PM', '10 PM', '11 PM', '12 AM', '1 AM', '2 AM', '3 AM', '4 AM', '5 AM'], NIGHT), ...hours(['6 AM', '7 AM', '8 AM', '9 AM'], DAY)]);
  });
});
