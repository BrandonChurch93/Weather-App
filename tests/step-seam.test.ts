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
import { readLayerAtStep, readTempAtStep } from '../src/data/fieldDoor';
import { cellValue, type LayerRead } from '../src/data/fields';
import * as load from '../src/data/load';
import * as seam from '../src/data/stepSeam';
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

// THE LEAD'S CONDITIONS (D526, Dec 11, 2026): only on a fresh reading; one rule for the chips and for the Temperature
// layer's colour (src/data/stepSeam.ts, src/data/fieldDoor.ts `readTempAtStep`).
describe('the seam: only on a fresh reading, and one rule for the colour', () => {
  it('a reading that is not fresh carries nothing into the steps', () => {
    expect(seam.easedTemp(53, 64, 54, 1, false)).toBe(53);
    expect(seam.easedTemp(53, 64, 54, 1, true)).toBe(Math.round(53 + 10 * (1 - 1 / seam.STEP_SEAM_HOURS)));
  });
  it('a field is fresh when it is of the now family and valid within 90 minutes of the instant', () => {
    expect(seam.STEP_SEAM_FRESH_MS).toBe(90 * 60000);
    expect(seam.freshField({ family: 'now', validMs: INSTANT - 61 * 60000 }, INSTANT)).toBe(true);
    expect(seam.freshField({ family: 'now', validMs: INSTANT - 91 * 60000 }, INSTANT)).toBe(false);
    expect(seam.freshField({ family: 'forecast', validMs: INSTANT }, INSTANT)).toBe(false);
    expect(seam.freshField(null, INSTANT)).toBe(false);
  });
  it('the picture of a step is the forecast\'s moved cell by cell by the chips\' rule; a cell with no data keeps the forecast\'s', () => {
    const layer = { columns: 2, rows: 1, stride: 1, centreOfFirstCell: 0, offset: -60, step: 1, bytes: 1, noData: 255, parts: [] };
    const meta = { grid: { any: 1 }, layers: { temp: layer } } as unknown as LayerRead['meta'];
    const of = (a: number, b: number): LayerRead => ({ meta, picture: { width: 2, height: 1, channels: 1, data: new Uint8Array([a, b]) } });
    // Forecast of the step 53 and 40 F, of the hour of NOW 54 and no data, shown at NOW 64 and 70.
    const got = seam.easedTempPicture(of(113, 100), of(114, 255), of(124, 130), 3);
    expect(Array.from(got.data)).toEqual([113 + 5, 100]);
    expect(Array.from(seam.easedTempPicture(of(113, 100), of(114, 255), of(124, 130), seam.STEP_SEAM_HOURS).data)).toEqual([113, 100]);
  });
});

describe.skipIf(!existsSync(join(ROOT, 'data', 'showcase', 'day', 'fields', 'index.json')))('the colour of a step on the showcase day', () => {
  const FIELDS = join('data', 'showcase', 'day', 'fields');
  const fieldJson = (path: string): Promise<unknown | null> => json(join(FIELDS, path));
  const fieldBytes = (path: string): Promise<Uint8Array | null> => bytesOf(join(FIELDS, path));
  const DAY = Date.parse(config.showcase.moment);
  it('step 0 is the field of NOW, a step inside the seam lies between NOW and the forecast, the last hour of the seam is the forecast itself', async () => {
    const now = await readTempAtStep(DAY, 0, fieldJson, fieldBytes), one = await readTempAtStep(DAY, 1, fieldJson, fieldBytes);
    const plain = await readLayerAtStep('temp', DAY, 1, fieldJson, fieldBytes), last = await readTempAtStep(DAY, seam.STEP_SEAM_HOURS, fieldJson, fieldBytes);
    const lastPlain = await readLayerAtStep('temp', DAY, seam.STEP_SEAM_HOURS, fieldJson, fieldBytes);
    expect(now?.family).toBe('now');
    expect(one).not.toBeNull();
    expect(plain).not.toBeNull();
    expect(last?.picture.data).toEqual(lastPlain?.picture.data);
    // The mean move from NOW to step 1, over the cells all three hold: no larger eased than as the forecast stands.
    const L = one!.meta.layers.temp!, N = now!.meta.layers.temp!;
    let eased = 0, raw = 0, cells = 0;
    for (let row = 0; row < L.rows; row += 7) for (let column = 0; column < L.columns; column += 7) {
      const n = cellValue(N, now!.picture, column, row), e = cellValue(L, one!.picture, column, row), f = cellValue(L, plain!.picture, column, row);
      if (n === null || e === null || f === null) continue;
      eased += Math.abs(e - n); raw += Math.abs(f - n); cells += 1;
    }
    expect(cells).toBeGreaterThan(100);
    if (process.env.SEAM_TABLE) console.log(`SEAM colour: cells ${cells}, mean move NOW to step 1: forecast as it stands ${(raw / cells).toFixed(2)} F, eased ${(eased / cells).toFixed(2)} F, fresh ${seam.freshField(now, DAY)}`);
    expect(eased).toBeLessThanOrEqual(raw + 1e-6);
  });

  // The lead's question of Dec 11, 2026, 4:44 PM MT: is the Temperature picture at steps 1 and 2 still NOW's? Read off the
  // pictures' own bytes, so the hour's light has no part in it.
  it('the picture of steps 1, 2 and 24 is not the picture of NOW', async () => {
    const now = await readTempAtStep(DAY, 0, fieldJson, fieldBytes);
    const N = now!.meta.layers.temp!;
    for (const step of [1, 2, 24]) {
      const at = await readTempAtStep(DAY, step, fieldJson, fieldBytes);
      expect(at).not.toBeNull();
      const L = at!.meta.layers.temp!;
      let moved = 0, changed = 0, cells = 0;
      for (let row = 0; row < L.rows; row += 7) for (let column = 0; column < L.columns; column += 7) {
        const n = cellValue(N, now!.picture, column, row), e = cellValue(L, at!.picture, column, row);
        if (n === null || e === null) continue;
        moved += Math.abs(e - n); cells += 1; if (Math.abs(e - n) >= 0.5) changed += 1;
      }
      if (process.env.SEAM_TABLE) console.log(`SEAM step ${step}: cells ${cells}, mean move from NOW ${(moved / cells).toFixed(2)} F, cells moved half a degree or more ${changed}`);
      expect(changed).toBeGreaterThan(cells / 10);
    }
  });
});
