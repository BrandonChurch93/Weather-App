// The week row's seventh day on a night kind. After midnight the service's 14 periods end on the seventh day's daytime, so that
// day has no night period; its low is then the grid's own for that night (src/data/values.ts, the week, 3.6). Seen on Stars'
// plate of the week row on Dec 11, 2026: Thursday showed a high (79°) and no low.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { setValues } from '../src/data/load';
import { DAYS_HELD } from '../src/data/values';
import { SHOWCASE, diskSet } from './dataSet';

const KINDS = join(SHOWCASE, '..', 'kinds');
/** Celsius to Fahrenheit, as the grid's layers are sent. */
const toF = (c: number): number => (c * 9) / 5 + 32;

describe.skipIf(!existsSync(KINDS))('the week row: every day of every kind has a high and a low', () => {
  const keys = existsSync(KINDS) ? readdirSync(KINDS).sort() : ['none'];
  it.each(keys)('%s', async (key) => {
    const values = setValues(await diskSet(join(KINDS, key)), 'showcase').places[0]!.values;
    for (let d = 0; d < DAYS_HELD; d += 1) for (const part of ['high', 'low']) expect(values[`day[${d}].${part}`]?.text, `${key} day ${d} ${part}`).toMatch(/^-?\d+°$/);
  });
  it('Stars at 1 AM: the seventh day has no night period, and its low is the grid\'s last night but one', async () => {
    const folder = join(KINDS, 'stars');
    const periods = (JSON.parse(readFileSync(join(folder, 'forecast', 'denver-co.json'), 'utf8')) as { properties: { periods: { isDaytime: boolean }[] } }).properties.periods;
    expect(periods[periods.length - 1]!.isDaytime).toBe(true);
    const nights = (JSON.parse(readFileSync(join(folder, 'grid', 'denver-co.json'), 'utf8')) as { properties: { minTemperature: { values: { value: number }[] } } }).properties.minTemperature.values;
    const values = setValues(await diskSet(folder), 'showcase').places[0]!.values;
    // The grid's nights run from tonight on: the night of the seventh day is the seventh after tonight's.
    expect(values[`day[${DAYS_HELD - 1}].low`]?.raw).toBeCloseTo(toF(nights[DAYS_HELD]!.value), 6);
  });
});
