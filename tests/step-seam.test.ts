// The seam of the Map's time bar between NOW and the hours after (src/data/load.ts, `easedTemp`). NOW is a reading (a
// station's for a saved place, the newest hour's field for another city); the steps are a forecast made hours before.
// On the film's recorded day (Dec 5, 2026, 5:01 PM MT) New York's chip read 64 at NOW and 54 an hour on. Held here:
// the forecast's error at NOW is carried into the steps and let go evenly over STEP_SEAM_HOURS, a step from that
// hour on is the forecast's own, a city with no base keeps the forecast's value, and the made day's steps stand.
// SEAM_TABLE=1 prints the towns' rows of the recorded day (the lab's table, lab/sources/step-seam.md).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import * as load from '../src/data/load';
import { createSource } from '../src/data/source';

const config = loadConfig();
const ROOT = join(__dirname, '..');
const ID = '20261206T0001Z';
const INSTANT = Date.parse('2026-12-06T00:01:00Z');
const json = async (path: string): Promise<unknown | null> => (existsSync(join(ROOT, path)) ? JSON.parse(readFileSync(join(ROOT, path), 'utf8')) : null);
const bytesOf = async (path: string): Promise<Uint8Array | null> => (existsSync(join(ROOT, path)) ? new Uint8Array(readFileSync(join(ROOT, path))) : null);
const TOWNS = ['denver-co', 'seattle-wa', 'san-francisco-ca', 'los-angeles-ca', 'phoenix-az', 'chicago-il', 'new-york-ny', 'atlanta-ga', 'minneapolis-mn', 'miami-fl', 'dallas-tx'];
const eased = (load as { easedTemp?: (forecastF: number, shownNow: unknown, forecastNow: number | undefined, step: number) => number }).easedTemp;
const HOURS = (load as { STEP_SEAM_HOURS?: number }).STEP_SEAM_HOURS ?? 0;

describe.skipIf(eased === undefined)('the seam between NOW and the hours after: the rule', () => {
  it('the forecast\'s error at NOW is carried into the steps and let go evenly', () => {
    // New York on the recorded day: 64 shown at NOW, the forecast said 54 for that hour and 53, 52 for the two after.
    expect(eased!(53, 64, 54, 1)).toBe(Math.round(53 + 10 * (1 - 1 / HOURS)));
    expect(eased!(52, 64, 54, 2)).toBe(Math.round(52 + 10 * (1 - 2 / HOURS)));
    expect(eased!(50, 64, 54, HOURS)).toBe(50);
    expect(eased!(50, 64, 54, HOURS + 5)).toBe(50);
  });
  it('a forecast that agreed with NOW is left as it stands, and so is a city with no reading or no base', () => {
    expect(eased!(61, 64, 64, 1)).toBe(61);
    expect(eased!(61, undefined, 64, 1)).toBe(61);
    expect(eased!(61, 64, undefined, 1)).toBe(61);
  });
});

describe.skipIf(!existsSync(join(ROOT, 'data', 'recorded', ID, 'fields', 'index.json')))('the seam on the film\'s recorded day', () => {
  it('no town\'s chip moves more than 4 degrees between NOW and the hour after, and every town of NOW keeps a value at the steps', async () => {
    const source = createSource(config, parseAddress(`/map?recorded=${ID}&layer=temperature`, config), { sameOrigin: json, sameOriginBytes: bytesOf });
    for (const step of [0, 1]) await source.load(parseAddress(`/map?recorded=${ID}&layer=temperature&step=${step}`, config), INSTANT);
    const at = (step: number, id: string): number | undefined => source.values(parseAddress(`/map?recorded=${ID}&layer=temperature&step=${step}`, config), INSTANT).get(`city[${id}].temp`)?.raw as number | undefined;
    const rows = TOWNS.map((id) => [id, ...[0, 1, 2, 3, 4, 5, 6].map((step) => at(step, id))] as const);
    if (process.env.SEAM_TABLE) for (const row of rows) console.log(`SEAM ${row[0].padEnd(18)} ${row.slice(1).map((value) => String(value ?? '-').padStart(4)).join('')}`);
    const shown = rows.filter((row) => typeof row[1] === 'number' && typeof row[2] === 'number');
    expect(shown.length).toBeGreaterThanOrEqual(8);
    if (eased === undefined) return;
    // Before: New York 64 to 54, Dallas 80 to 72, Phoenix 61 to 54. The forecast's own move over that hour is 5 degrees at most
    // (Los Angeles at sunset, 65 to 60); eased, the largest step from NOW is 4 (Los Angeles 66 to 62, Phoenix 61 to 57).
    for (const row of shown) expect(Math.abs((row[2] as number) - Math.round(row[1] as number)), row[0]).toBeLessThanOrEqual(4);
    expect(rows.find((row) => row[0] === 'new-york-ny')!.slice(1).map((value) => Math.round(value as number))).toEqual([64, 62, 58, 56, 51, 47, 44]);
    // A town that had a value at NOW has one at every step the recording holds.
    for (const row of shown) for (const step of [1, 2, 3, 4, 5, 6]) expect(typeof row[1 + step], `${row[0]} step ${step}`).toBe('number');
  });
});
