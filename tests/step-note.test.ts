// The note of a place's chip on the Map's rain layer at a step of the time bar (src/data/load.ts, `screenValues`):
// the words of the place's own forecast for the step's hour, so a chip that says "Snow" at NOW does not go bare when
// the bar leaves NOW. A warning's note is NOW's alone.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stepHourMs } from '../src/data/fields';
import { createSource, type SourceValues } from '../src/data/source';

const ROOT = join(__dirname, '..');
const config = loadConfig();
const DAY_MS = Date.parse(config.showcase.moment);

describe.skipIf(!existsSync(join(ROOT, 'data', 'showcase', 'day', 'manifest.json')))('the note of a chip at a step of the Map', () => {
  const source = createSource(config, parseAddress('/map?mode=capture', config), {
    shipped: async (file) => (existsSync(join(ROOT, file)) ? JSON.parse(readFileSync(join(ROOT, file), 'utf8')) : null),
    shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null),
  });
  const at = (step: number, layer = 'rain'): SourceValues => source.values(parseAddress(`/map?mode=capture&layer=${layer}&step=${step}`, config), DAY_MS);
  beforeAll(async () => {
    await source.load(parseAddress('/map?mode=capture&layer=rain&step=3', config));
  });

  it('at NOW the note of a place is its condition now, as before', () => {
    const now = at(0);
    expect(now.get('city[denver-co].condition')?.text).toBe(now.of('denver-co')?.get('now.condition')?.text);
  });

  it('at a step the note of a place of the set is the words of its own forecast for that hour', () => {
    for (const step of [1, 3, 12, 24]) {
      const values = at(step);
      for (const id of ['denver-co', 'seattle-wa', 'new-york-ny']) {
        const own = values.of(id)!;
        // `hour[step + 1]` is the step's hour: the bar's first hour is `hour[1]`.
        expect(own.get(`hour[${step + 1}].label`)?.raw, `${id} step ${step}`).toBe(stepHourMs(DAY_MS, step));
        const words = own.get(`hour[${step + 1}].icon`)?.short;
        expect(words, `${id} step ${step}`).toBeTruthy();
        expect(values.get(`city[${id}].condition`)?.text, `${id} step ${step}`).toBe(words);
      }
    }
  });

  it('the note stands beside the step\'s number and never alone: a source that has read no picture of a later step gives no note there', async () => {
    const fresh = createSource(config, parseAddress('/map?mode=capture&layer=rain', config), {
      shipped: async (file) => (existsSync(join(ROOT, file)) ? JSON.parse(readFileSync(join(ROOT, file), 'utf8')) : null),
      shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null),
    });
    await fresh.load(parseAddress('/map?mode=capture&layer=rain', config));
    const later = fresh.values(parseAddress('/map?mode=capture&layer=rain', config), DAY_MS).step?.(1);
    expect(later).toBeDefined();
    expect(later!.get('city[denver-co].temp')).toBeUndefined();
    expect(later!.get('city[denver-co].condition')).toBeUndefined();
  });

  it('a warning\'s note is given at NOW alone, and the other layers keep their own notes at a step', () => {
    const now = at(0), later = at(3);
    const warned = now.ids('city').find((id) => /until/.test(now.get(`city[${id}].condition`)?.text ?? ''));
    expect(warned).toBeDefined();
    expect(later.get(`city[${warned}].condition`)?.text ?? '').not.toMatch(/until/);
    expect(at(3, 'temperature').get('city[denver-co].condition')).toBeUndefined();
  });
});
