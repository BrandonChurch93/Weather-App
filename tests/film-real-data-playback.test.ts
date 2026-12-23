import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import {
  decodePng, parseFieldsMeta, readLayersAtSteps, stepHourMs, valueAt,
  type LayerRead, type MapLayer,
} from '../src/data/fields';
import { fieldDoor, openFieldDoor, readLayerAtStep, readRainAtStep, readTempAtStep, type FieldDoor } from '../src/data/fieldDoor';

// A long upstream index is not evidence of playable hours: the recorder saves
// only a window. Exercise the same decoders as the two Map consumers.
const showcase = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const { realDataDay: day, realDataShot: shot } = showcase.film;
const root = join('data/recorded', day);
const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));
const instant = Date.parse(manifest.instant);
const layers: MapLayer[] = ['wind', 'temp', 'cloud'];

// Resolve the expected file independently of the step readers. A comparison
// between readers alone misses a shared off-by-one error in the forecast run.
async function original(door: FieldDoor, metaPath: string, pngPath: string) {
  const meta = parseFieldsMeta(await door.json('fields/' + metaPath));
  const bytes = await door.bytes('fields/' + pngPath);
  if (!bytes) throw new Error('Missing recorded reference: ' + pngPath);
  return { meta, picture: await decodePng(bytes) };
}
const savedDoor = fieldDoor();

function recorded(missing?: string): FieldDoor {
  const files = new Set(manifest.files.map((entry: { path: string }) => entry.path));
  const fieldPath = (path: string) => path.startsWith('fields/') ? path : 'fields/' + path;
  const excluded = missing === undefined ? undefined : fieldPath(missing);
  const bytes = async (path: string) => {
    const key = fieldPath(path);
    return files.has(key) && key !== excluded ? new Uint8Array(readFileSync(join(root, key))) : null;
  };
  return {
    bytes,
    async json(path) {
      const data = await bytes(path);
      return data ? JSON.parse(new TextDecoder().decode(data)) : null;
    },
  };
}

function checked<T extends LayerRead>(read: T | null, label: string): T {
  if (!read) throw new Error('Missing recorded Map field: ' + label);
  const { width, height, channels, data } = read.picture;
  expect(width).toBeGreaterThan(1);
  expect(height).toBeGreaterThan(1);
  expect(channels).toBeGreaterThan(0);
  expect(data.byteLength).toBe(width * height * channels);
  return read;
}

afterEach(() => { openFieldDoor(null); });

afterAll(() => {
  openFieldDoor(savedDoor);
  vi.unstubAllGlobals();
});

describe('real-data film Map playback', () => {
  it('uses real recorded weather through the last forecast change', async () => {
    expect(shot).toBe('tour:map');
    expect(manifest.recorded).toBe(true);
    expect(Number.isFinite(instant)).toBe(true);
    const index = JSON.parse(readFileSync(join(root, 'fields/index.json'), 'utf8'));
    const nowMs = Date.parse(index.families.now.valid);
    expect(Number.isFinite(nowMs)).toBe(true);
    expect(nowMs).toBeLessThanOrEqual(instant);
    vi.stubGlobal('__FILM_BLOCK__', showcase.film);
    vi.stubGlobal('__FILM_RECORDED__', [day]);
    const [{ shotState }, { cueFrame, shotAt }, { parseAddress }] = await Promise.all([
      import('../src/film/shots'),
      import('../src/film/timeline'),
      import('../src/app/address'),
    ]);
    const start = cueFrame(shot);
    const cut = shotAt(start);
    expect(cut.starts_on).toBe(shot);
    expect(cut.from_frame).toBe(start);
    const steps: number[] = [];
    const changes: number[] = [];
    for (let frame = start; frame < cut.to_frame; ++frame) {
      const state = parseAddress(shotState(frame).address!, showcase);
      expect(state.recorded, 'recording at frame ' + frame).toBe(day);
      const step = state.step ?? 0;
      if (step === steps.at(-1)) continue;
      expect(step, 'forecast hour at frame ' + frame).toBe(steps.length);
      steps.push(step);
      changes.push(frame);
    }
    expect(changes[1]).toBe(cueFrame('tour:play'));
    expect([...steps]).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(shotAt(cut.to_frame - 1).starts_on).toBe(shot);
    expect(shotAt(cut.to_frame).starts_on).not.toBe(shot);
    openFieldDoor(recorded());
    const { json, bytes } = fieldDoor()!;
    // Read the fixture directly, without asking either playback path which
    // file to select. Forecast hour zero is a baseline, not the analysis.
    const reference = recorded();
    const sampleOf = async (layer: typeof layers[number] | 'rain', meta: string, file: string) => {
      const source = await original(reference, meta, file);
      const value = valueAt(source.meta, layer, source.picture, 39.74, -104.99);
      if (value === null || !Number.isFinite(value)) throw new Error('No Denver sample: ' + file);
      return value;
    };
    const forecast = (layer: typeof layers[number] | 'rain', step: number) =>
      sampleOf(layer, 'forecast/2026120518/meta.json',
        'forecast/2026120518/' + layer + '-f' + String(6 + step).padStart(2, '0') + '.png');
    const analysis = (layer: typeof layers[number]) =>
      sampleOf(layer, 'now/2026120523/meta.json', 'now/2026120523/' + layer + '.png');
    const offset = await analysis('temp') - await forecast('temp', 0);
    const seen = new Map<string, number>();
    await readLayersAtSteps(layers, instant, json, bytes, (step, layer, read) => {
      const { picture, meta } = checked(read, layer + ':' + step);
      const sample = valueAt(meta, layer, picture, 39.74, -104.99);
      if (sample !== null) seen.set(layer + ':' + step, sample);
    });
    for (const step of steps) {
      const hour = stepHourMs(instant, step);
      for (const layer of layers) {
        const field = layer === 'temp' ? await readTempAtStep(instant, step, json, bytes)
          : await readLayerAtStep(layer, instant, step, json, bytes);
        const label = layer + ':' + step;
      const { meta, picture, family, validMs } = checked(field, label);
      expect(family, label).toBe(step === 0 ? 'now' : 'forecast');
      expect(validMs, label).toBe(step === 0 ? nowMs : hour);
      const single = valueAt(meta, layer, picture, 39.74, -104.99);
      expect(Number.isFinite(single), label).toBe(true);
      // The bulk reader always serves the forecast, including the f06 baseline.
      const model = await forecast(layer, step);
      expect(seen.get(label), label).toBe(model);
      if (step === 0) {
        expect(single, label).toBe(await analysis(layer));
      } else if (layer === 'temp' && step < 6) {
        // Each cell is rounded to the nearest 0.75 °F before interpolation.
        const eased = model + offset * (1 - step / 6);
        expect(Math.abs(single! - eased), label).toBeLessThanOrEqual(0.375 + 1e-9);
      } else {
        expect(single, label).toBe(model);
      }
      }
    const rain = await readRainAtStep(instant, step, json, bytes);
    const label = 'rain:' + step;
    const { meta, picture, from, validMs } = checked(rain, label);
    expect(from, label).toBe(step === 0 ? 'radar' : 'forecast');
    const expected = step === 0
      ? await sampleOf('rain', 'rain/meta.json', 'rain/20261205-235000.png')
      : await forecast('rain', step);
    expect(valueAt(meta, 'rain', picture, 39.74, -104.99), label).toBe(expected);
    if (step > 0) expect(validMs, label).toBe(hour);
    }
  }, 30_000);

  it('fails the coverage check when one required PNG is missing, even if later hours play', async () => {
    const door = recorded();
    const paths: string[] = [];
    const step = 3;
    checked(await readLayerAtStep('wind', instant, step, door.json, async path => {
      paths.push(path);
      return door.bytes(path);
    }), 'wind:3');
    expect(paths).toHaveLength(1);
    const { json, bytes } = recorded(paths[0]);
    const absent = await readLayerAtStep('wind', instant, step, json, bytes);
    expect(() => checked(absent, 'wind:3')).toThrow('Missing recorded Map field: wind:3');
    checked(await readLayerAtStep('wind', instant, step + 1, json, bytes), 'wind:4');
  });
});
