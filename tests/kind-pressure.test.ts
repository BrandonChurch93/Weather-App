// THE PRESSURE OF THE HOURS UNDER A KIND (src/data/values.ts, `carryPressure`). A kind's set ships no `pres` picture,
// so its Pressure page had no chart of the next hours, no "Next 6 hours" and nothing where they stand (MEASURED on
// the built page under kind=sunny, Dec 11, 2026). A first form: an hour with no step of the field reads the pressure
// of now with the past 3 hours' change carried on. Held here: every kind has the eight columns; a flat set gives a
// flat chart; a set that fell keeps falling at its own rate; the made day reads its field and is not carried, and
// with no field has no chart, as before.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource, type SourceValues } from '../src/data/source';

const ROOT = join(__dirname, '..');
const config = loadConfig();
const json = async (file: string): Promise<unknown> => (existsSync(join(ROOT, file)) ? JSON.parse(readFileSync(join(ROOT, file), 'utf8')) : null);
const bytes = async (file: string): Promise<Uint8Array | null> => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
const COLUMNS = [0, 2, 3, 4, 5, 6, 7, 8];

async function valuesOf(query: string, shipped = json, shippedBytes: typeof bytes | (() => Promise<null>) = bytes): Promise<SourceValues> {
  const at = parseAddress(`/pressure?mode=capture${query}`, config);
  const source = createSource(config, at, { shipped, shippedBytes });
  await source.load(at);
  return source.values(at, Date.parse(config.showcase.moment));
}
const column = (values: SourceValues, k: number) => values.get(`hour[${k}].pres`);

describe.skipIf(!existsSync(join(ROOT, 'data', 'showcase', 'kinds', 'sunny', 'manifest.json')))('the pressure of the hours under a kind', () => {
  it('every kind has the eight columns of the chart and "Next 6 hours"', async () => {
    for (const kind of Object.keys(config.kinds)) {
      const values = await valuesOf(`&kind=${kind}`);
      expect(values.get('pres.value'), kind).toBeDefined();
      for (const k of COLUMNS) expect(column(values, k)?.text, `${kind} hour[${k}]`).toMatch(/^\d\d\.\d\d$/);
      expect(values.get('pres.next6'), kind).toBeDefined();
    }
  });

  it('a set whose readings stood still gives a flat chart and no change', async () => {
    const values = await valuesOf('&kind=sunny');
    const now = values.get('pres.value')!;
    expect(values.get('pres.past3')?.raw).toBe(0);
    for (const k of COLUMNS) expect(column(values, k)?.raw, `hour[${k}]`).toBe(now.raw);
    expect(values.get('pres.next6')?.raw).toBe(0);
    expect(values.get('pres.outlook')).toBeUndefined();
  });

  it('a set that fell keeps falling at its own rate: the past 3 hours\' change, carried on hour by hour', async () => {
    // The same set with the reading of 3 hours ago 3 hPa higher: it fell 3 hPa in 3 hours.
    const fell = async (file: string): Promise<unknown> => {
      const reply = (await json(file)) as { features?: { properties: { timestamp: string; barometricPressure: { value: number }; seaLevelPressure?: { value: number } } }[] } | null;
      if (reply === null || !/kinds\/sunny\/obslist\//.test(file) || !reply.features) return reply;
      const newest = Math.max(...reply.features.map((f) => Date.parse(f.properties.timestamp)));
      for (const f of reply.features) {
        const hoursBack = (newest - Date.parse(f.properties.timestamp)) / 3600000;
        f.properties.barometricPressure.value += hoursBack * 100;
        if (f.properties.seaLevelPressure) f.properties.seaLevelPressure.value += hoursBack * 100;
      }
      return reply;
    };
    const values = await valuesOf('&kind=sunny', fell);
    const now = values.get('pres.value')!.raw as number, past3 = values.get('pres.past3')!.raw as number;
    expect(past3).toBeLessThan(-0.08);
    expect(past3).toBeGreaterThan(-0.1);
    // hour[k] of the chart is k - 1 whole hours on (hour[1] is the hour NOW stands in for).
    for (const k of COLUMNS.slice(1)) expect(column(values, k)!.raw as number, `hour[${k}]`).toBeCloseTo(now + (past3 * (k - 1)) / 3, 6);
    expect(values.get('pres.next6')!.raw as number).toBeLessThan(-0.15);
    expect(values.get('pres.next6')!.text).toMatch(/^-0\.\d\d/);
  });

  it('the made day reads its field: it is not carried, and with no field it has no chart of the hours', async () => {
    const day = await valuesOf('');
    expect(column(day, 8)?.text).toBe('29.98');
    expect(day.get('pres.next6')?.text).toMatch(/^\+0\.05/);
    const bare = await valuesOf('', json, async () => null);
    expect(bare.get('pres.value')).toBeDefined();
    expect(column(bare, 2)).toBeUndefined();
    expect(bare.get('pres.next6')).toBeUndefined();
  });
});
