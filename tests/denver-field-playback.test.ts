import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { readLayerAtStep, readRainAtStep, readTempAtStep } from '../src/data/fieldDoor';
import {
  cellHeld, decodePng, gridPosition, parseFieldsMeta, valueAt,
  type FieldsMeta, type Picture, type ReadFieldBytes, type ReadFieldJson,
} from '../src/data/fields';

const lat = 39.74, lon = -104.99;
const days = [
  ['recorded/20261206T0001Z', '2026120518', 6, '2026120523', '20261205-235000'],
  ['showcase/day', '2026061818', 8, '2026061902', '20260619-014000'],
] as const;

type Field = { meta: FieldsMeta; picture: Picture };
function present<T>(value: T | null | undefined, label: string): T {
  if (value == null) throw new Error('Missing ' + label);
  return value;
}

for (const [folder, run, baseline, now, radar] of days) {
  const root = resolve('data', folder);
  const manifest: { instant: string; files: (string | { path: string })[] } =
    JSON.parse(readFileSync(resolve(root, 'manifest.json'), 'utf8'));
  const declared = new Set(manifest.files.map(file => typeof file === 'string' ? file : file.path));
  const json: ReadFieldJson = async name => declared.has('fields/' + name)
    ? JSON.parse(readFileSync(resolve(root, 'fields', name), 'utf8')) : null;
  const bytes: ReadFieldBytes = async name => declared.has('fields/' + name)
    ? new Uint8Array(readFileSync(resolve(root, 'fields', name))) : null;
  const stamp = Date.parse(manifest.instant);
  const forecast = 'forecast/' + run;
  const png = (layer: string, k: number) => layer + '-f' + String(baseline + k).padStart(2, '0') + '.png';

  // Read the exact source image independently of the app's run and lead-time selection.
  async function source(dir: string, file: string): Promise<Field> {
    const meta = present(parseFieldsMeta(await json(dir + '/meta.json')), dir);
    const path = dir + '/' + file;
    const picture = present(await decodePng(present(await bytes(path), path)), path);
    return { meta, picture };
  }
  function sample(field: Field, layer: 'temp' | 'rain' | 'wind', longitude = lon) {
    return present(valueAt(field.meta, layer, field.picture, lat, longitude), layer + ' sample');
  }

  it(folder + ': Denver temperature carries the analysis correction through six forecast hours', async () => {
    const analysis = await source('now/' + now, 'temp.png');
    const base = await source(forecast, png('temp', 0));
    const offset = sample(analysis, 'temp') - sample(base, 'temp');
    const position = present(gridPosition(base.meta.grid, lat, lon), 'Denver grid position');
    const layer = base.meta.layers.temp;
    const index = (v: number) => Math.floor((v - layer.centreOfFirstCell) / layer.stride);
    const x0 = index(position.x), y0 = index(position.y);
    for (let k = 0; k <= 6; k++) {
      const expected = await source(forecast, png('temp', k));
      const actual = present(await readTempAtStep(stamp, k, json, bytes), 'temperature hour ' + k);
      const ideal = sample(expected, 'temp') + offset * (1 - k / 6);
      expect(Math.abs(sample(actual, 'temp') - ideal)).toBeLessThanOrEqual(0.375);
      if (k === 0) expect(sample(actual, 'temp')).toBe(sample(analysis, 'temp'));
      if (k === 6) expect(sample(actual, 'temp')).toBe(sample(expected, 'temp'));

      // Quantization belongs to each of the four source cells, not the interpolated reading.
      for (const x of [x0, x0 + 1]) for (const y of [y0, y0 + 1]) {
        const cell = (f: Field) => present(cellHeld('temp', f.meta.layers.temp, f.picture, x, y), 'temperature cell');
        const delta = cell(analysis) - cell(base);
        expect(cell(actual)).toBe(cell(expected) + Math.round(delta * (6 - k) / 6 / 0.75) * 0.75);
      }
    }
  });

  it(folder + ': Denver rain moves from radar to forecast and a missing wind hour stays missing', async () => {
    for (let k = 0; k <= 6; k++) {
      const expected = k === 0 ? await source('rain', radar + '.png') : await source(forecast, png('rain', k));
      const actual = present(await readRainAtStep(stamp, k, json, bytes), 'rain hour ' + k);
      expect(actual.from).toBe(k === 0 ? 'radar' : 'forecast');
      expect(sample(actual, 'rain')).toBe(sample(expected, 'rain'));
      if (folder.startsWith('recorded/') && k === 0) {
        expect(sample(actual, 'rain')).toBeCloseTo(1.827714, 6);
        expect(sample(actual, 'rain', -105.6)).toBe(0);
      }
      if (folder.startsWith('recorded/') && k === 5) expect(sample(actual, 'rain')).toBe(0);
    }
    const withoutThird: ReadFieldBytes = async name => name === forecast + '/' + png('wind', 3) ? null : bytes(name);
    const wind = (k: number, read: ReadFieldBytes) => readLayerAtStep('wind', stamp, k, json, read);
    const third = present(await wind(3, bytes), 'wind hour 3');
    expect(sample(third, 'wind')).toEqual(sample(await source(forecast, png('wind', 3)), 'wind'));
    expect(await wind(3, withoutThird)).toBeNull();
    const fourth = present(await wind(4, withoutThird), 'wind hour 4');
    expect(sample(fourth, 'wind')).toEqual(sample(await source(forecast, png('wind', 4)), 'wind'));
  });
}
