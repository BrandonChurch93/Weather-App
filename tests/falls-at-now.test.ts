// THE MAP AT NOW UNDER A KIND IN WHICH SOMETHING FALLS (D603, Dec 12, 2026). SEEN: the Map at NOW under Snow and under Ice
// drew no fall under its cloud. The values told `map.rain_rate` as 0 for every kind that is not a rain kind, and the stage
// reads 0 as "nothing falls" (src/scenes/map/hour.ts, `fallsAt`). Held here: under a kind in which something falls the
// rate is the place's own where that is over 0 and else is not told; under a kind in which nothing falls it is 0; and at a
// step of the time bar a falling kind is never told 0 either.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { isFallingKind, isRainKind, type Kind } from '../src/data/codes';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { fromDisk } from './dataSet';

const ROOT = join(__dirname, '..');
const config = loadConfig();
const SHOWN_AT = Date.parse(config.showcase.moment);
const KINDS = readdirSync(join(ROOT, 'data', 'showcase', 'kinds')) as Kind[];
const FALLING: Kind[] = ['rain', 'showers', 'rainbow', 'heavy_rain', 'thunderstorm', 'snow', 'blizzard', 'ice', 'tornado', 'hurricane'];
const at = (kind: Kind, step = 0) => parseAddress(`/map?mode=capture&layer=rain&kind=${kind}${step ? `&step=${step}` : ''}`, config);
const sourceOf = (kind: Kind) =>
  createSource(config, at(kind), {
    shipped: (file) => fromDisk(join(ROOT, file)),
    shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null),
  });

describe('the kinds in which something falls', () => {
  it('are the rain kinds and thunderstorm, snow, blizzard, ice, tornado and hurricane, and no other', () => {
    for (const kind of KINDS) expect(isFallingKind(kind), kind).toBe(FALLING.includes(kind));
    for (const kind of FALLING) expect(KINDS, kind).toContain(kind);
    for (const kind of KINDS) if (isRainKind(kind)) expect(isFallingKind(kind), kind).toBe(true);
    expect(isFallingKind(null)).toBe(false);
  });
});

describe('the rain rate the Map is told at NOW, on the Rain layer', () => {
  for (const kind of KINDS) {
    const falling = FALLING.includes(kind);
    it(`${kind}: ${falling ? 'the place\'s own rate over 0, else not told; never 0' : '0'}`, async () => {
      const source = sourceOf(kind);
      await source.load(at(kind));
      const now = source.values(at(kind), SHOWN_AT);
      expect(now.get('now.kind')?.raw).toBe(kind);
      const own = now.get('air.rain')?.raw, told = now.get('map.rain_rate');
      if (!falling) expect(told?.raw).toBe(typeof own === 'number' ? own : 0);
      else if (typeof own === 'number' && own > 0) expect(told?.raw).toBe(own);
      else expect(told).toBeUndefined();
      // The cloud over the place is the place's own sky, as before.
      expect(now.get('map.cloud_share')?.raw).toBe((now.get('air.cover')!.raw as number) / 100);
    });
  }
});

describe('the rain rate the Map is told at a step of the time bar', () => {
  for (const kind of ['snow', 'ice', 'blizzard'] as Kind[]) {
    it(`${kind}: over 0 or not told at steps 1, 2, 3, 6 and 12; never 0`, async () => {
      const source = sourceOf(kind);
      await source.load(at(kind));
      for (const step of [1, 2, 3, 6, 12]) {
        await source.load(at(kind, step));
        const told = source.values(at(kind, step), SHOWN_AT).get('map.rain_rate');
        if (told !== undefined) expect(told.raw as number, `step ${step}`).toBeGreaterThan(0);
      }
    });
  }
});
