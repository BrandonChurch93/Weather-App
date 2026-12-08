// The chips' points and the land (the lead's order of Dec 6, 2026, 11:40 AM MT, item 6): every city that may get a chip on the
// showcase day stands on the baked land, read through the grid the land is hung by (the stage's `mapLandGiven`), and the four
// cities of the coast stand near the land's own outline, to the bake's own grain. A land hung a little off, or a grid that is not the land's, puts a
// coast city in the sea or far inland, and fails here before any picture is drawn.
//
// The land's outline is the baked picture's own (`public/land/lines.png`, the coast's channel: texels to the outline, more than
// its middle inside the land), read at the texel under the point and never softened.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { screenValues, setValues } from '../src/data/load';
import { mapLandGiven } from '../src/scenes/map/land';
import { ANCHOR_POINTS_DEG, LAND_COASTS_DEG } from '../src/scenes/map/settings';
import { loadLand } from '../src/world/land/index';
import { landGrid, texelOf } from '../src/world/land/projection';
import { LAND_FILES } from '../src/world/land/settings';
import { diskSet, SHOWCASE } from './dataSet';
import { readJson, ROOT } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
/** The cities of the coast (the lead's four), and the share of the land's width each stands within of the land's outline. */
const COAST_CITIES = ['seattle-wa', 'san-francisco-ca', 'los-angeles-ca', 'miami-fl'] as const;
const COAST_WITHIN_SHARE = 0.01;
/**
 * Texels: how far outside the baked outline a city's point may read and still be on the land. One texel, the bake's own grain (a
 * texel is about 2.6 km, 0.06% of the land's width, under 1 CSS px on every layout): a city hall at the water stands in a texel
 * the outline gives to the sea. MEASURED Dec 6, 2026: New York -0.75 (lower Manhattan), Miami -0.25 (on Biscayne Bay); every
 * other city of the day inside (Chicago 0.50, Seattle 1.00, San Francisco 1.13, Los Angeles 8.38, the six inland at the
 * channel's farthest, 15.88). A land hung wrong misses by tens of texels.
 */
const ON_LAND_OVER_TEXELS = -1;

const repoFile = async (path: string): Promise<unknown> => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
const publicFile = async (path: string): Promise<Uint8Array> => new Uint8Array(readFileSync(join(ROOT, 'public', path)));

/** Texels from a place to the land's outline: more than 0 on the land. */
let coastAt: (latDeg: number, lonDeg: number) => number;
/** The land's width, texels: from its west coast's point to its east coast's (the slab's two ends). */
let landWidthTexels = 0;
/** The farthest the coast's channel can say, texels: a reading at it is "that far or farther". */
let farthestTexels = 0;
/** Every city of the showcase day that may get a chip, with its point in degrees. */
const cities: Record<string, { lat: number; lon: number }> = {};

beforeAll(async () => {
  const land = await loadLand(publicFile);
  const given = mapLandGiven(config, { file: publicFile, shipped: repoFile });
  await given.read(LAND_FILES.sheet);
  const { grid, rectangle } = given.fields({} as WorldFrame)!;
  const { width, height } = land.sheet.country;
  const { channel, middle, perTexel } = land.sheet.lines.coast;
  const texel = (latDeg: number, lonDeg: number) => { const at = landGrid(grid, latDeg, lonDeg); return texelOf(rectangle, width, height, at.x, at.y); };
  coastAt = (latDeg, lonDeg) => {
    const { u, v } = texel(latDeg, lonDeg);
    const x = Math.min(width - 1, Math.max(0, Math.floor(u))), y = Math.min(height - 1, Math.max(0, Math.floor(v)));
    return (land.lines.data[(y * width + x) * 3 + channel]! - middle) / perTexel;
  };
  landWidthTexels = texel(LAND_COASTS_DEG.east.lat, LAND_COASTS_DEG.east.lon).u - texel(LAND_COASTS_DEG.west.lat, LAND_COASTS_DEG.west.lon).u;
  farthestTexels = (255 - middle) / perTexel;
  const day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co');
  for (const id of day.ids('city')) {
    const lat = day.get(`city[${id}].lat` as never)?.raw, lon = day.get(`city[${id}].lon` as never)?.raw;
    if (typeof lat === 'number' && typeof lon === 'number') cities[id] = { lat, lon };
  }
  for (const [id, at] of Object.entries(ANCHOR_POINTS_DEG)) cities[id] ??= at;
});

describe('the chips\' points on the land', () => {
  it('reads an outline whose reach is under 1% of the land\'s width, so a coast city passes only where the channel is not at its farthest', () => {
    expect(landWidthTexels).toBeGreaterThan(0);
    // MEASURED Dec 6, 2026: the land 1669.3 texels wide, 1% of it 16.69, the channel's farthest 15.88: the bar is 15.75.
    expect(farthestTexels).toBeLessThan(landWidthTexels * COAST_WITHIN_SHARE);
    expect(Object.keys(cities).length).toBeGreaterThanOrEqual(Object.keys(ANCHOR_POINTS_DEG).length);
  });

  it('every city that may get a chip stands on the land, to one texel of its outline', () => {
    for (const [id, at] of Object.entries(cities)) expect(coastAt(at.lat, at.lon), `${id} at ${at.lat}, ${at.lon}`).toBeGreaterThan(ON_LAND_OVER_TEXELS);
  });

  it('Seattle, San Francisco, Los Angeles and Miami stand within 1% of the land\'s width of its outline', () => {
    const within = Math.min(landWidthTexels * COAST_WITHIN_SHARE, farthestTexels - 1 / 8);
    for (const id of COAST_CITIES) {
      const at = cities[id]!;
      const inside = coastAt(at.lat, at.lon);
      expect(inside, `${id} is on the land`).toBeGreaterThan(ON_LAND_OVER_TEXELS);
      expect(Math.abs(inside), `${id}: ${inside.toFixed(2)} texels inside, the bar ${within.toFixed(2)}`).toBeLessThan(within);
    }
  });

  it('and an inland city does not: Denver is farther than the channel can say', () => {
    const at = cities['denver-co']!;
    expect(coastAt(at.lat, at.lon)).toBeGreaterThanOrEqual(Math.min(landWidthTexels * COAST_WITHIN_SHARE, farthestTexels - 1 / 8));
  });
});
