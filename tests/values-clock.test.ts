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
/** The names the clock writes: every other name is the weather's and stays. */
const OF_THE_CLOCK = /^(place\.(date|time)|hour\[\d+\]\.label|bar\[\d+\]\.label|sun\.|moon\.|tonight\.(summary|rain_ends)$)/;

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
