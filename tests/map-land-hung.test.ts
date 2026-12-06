// The Map's land hung on the stage (the lead's orders of Dec 6, 2026, 9:35 and 9:44 AM MT): what the stage gives the land's
// drawer. The grid is read once from the shipped meta `public/land/land.json` names, and taken only where it hashes to the
// land's mark; the laying is the stage's one function; Storm's piece has a part of its own.
// That a frame does not depend on when the files came is proved in pixels by `tests/map-land-settled.mjs`.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { parseFieldsMeta } from '../src/data/fields';
import { shippedReader } from '../src/data/shipped';
import { stageFrame } from '../src/scenes';
import { mapGround } from '../src/scenes/map/chips';
import { landCutBy, landGridMark, mapLandGiven } from '../src/scenes/map/land';
import { ANCHOR_POINTS_DEG, DENVER_DEG } from '../src/scenes/map/settings';
import { landGrid } from '../src/world/land/projection';
import { LAND_FILES } from '../src/world/land/settings';
import { readJson, ROOT } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
/** Metres of the stage: a tenth of a millimetre, where a CSS px on the Map is some 2 mm. */
const WITHIN_M = 1e-4;

const sheetBytes = (): Uint8Array => new Uint8Array(readFileSync(join(ROOT, 'public', LAND_FILES.sheet)));
const sheet = (): unknown => JSON.parse(new TextDecoder().decode(sheetBytes()));
const repoFile = async (path: string): Promise<unknown> => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
const publicFile = async (path: string): Promise<Uint8Array> => new Uint8Array(readFileSync(join(ROOT, 'public', path)));

function frameOf(route: string, layout: Layout): WorldFrame {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress(`/${route}`, config),
    format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: DENVER_DEG.lat, lonDeg: DENVER_DEG.lon, heightM: 1609, utcOffsetMinutes: -360 },
    config,
    values: null,
  });
}

describe('the grid the land is hung by', () => {
  it('is a shipped file: the app reads the meta the land\'s sheet names', async () => {
    const cut = landCutBy(sheet());
    expect(await shippedReader(cut.meta), cut.meta).not.toBeNull();
  });

  it('hashes to the land\'s mark', async () => {
    const cut = landCutBy(sheet());
    expect(await landGridMark(await repoFile(cut.meta))).toBe(cut.gridSha256);
  });

  it('is refused where it does not carry the mark, and where it is not shipped', async () => {
    const other = { ...(await repoFile(landCutBy(sheet()).meta) as Record<string, unknown>) };
    other.grid = { ...(other.grid as Record<string, unknown>), cellMetres: 3001 };
    const wrong = mapLandGiven(config, { file: publicFile, shipped: async () => other });
    await expect(wrong.read(LAND_FILES.sheet)).rejects.toThrow(/not the one the land was cut by/);
    expect(wrong.fields({} as WorldFrame)).toBeNull();
    const absent = mapLandGiven(config, { file: publicFile, shipped: async () => null });
    await expect(absent.read(LAND_FILES.sheet)).rejects.toThrow(/not shipped/);
  });

  it('is in when the sheet is answered, with the rectangle the land\'s pictures cover, and no other file waits for it', async () => {
    const given = mapLandGiven(config, { file: publicFile, shipped: repoFile });
    expect(given.fields({} as WorldFrame)).toBeNull();
    await given.read(`${LAND_FILES.folder}lines.png`);
    expect(given.fields({} as WorldFrame)).toBeNull();
    await given.read(LAND_FILES.sheet);
    const fields = given.fields({} as WorldFrame)!;
    const meta = parseFieldsMeta(await repoFile(landCutBy(sheet()).meta));
    expect(fields.grid).toEqual(meta.grid);
    // public/land/land.json, `rectangle`: half a cell before the grid's first point to half a cell past its last.
    const raw = (await repoFile(landCutBy(sheet()).meta) as { grid: { columns: number; rows: number } }).grid;
    expect(fields.rectangle).toEqual({ west: -0.5, east: raw.columns + 0.5, south: -0.5, north: raw.rows + 0.5 });
  });
});

describe('the laying the land is given', () => {
  it('is named by the layout, and puts a city of the grid where the stage puts its dot', async () => {
    const given = mapLandGiven(config, { file: publicFile, shipped: repoFile });
    await given.read(LAND_FILES.sheet);
    const grid = given.fields({} as WorldFrame)!.grid;
    for (const layout of LAYOUTS) {
      const frame = frameOf('map', layout);
      const slab = frame.objects.find((object) => object.id === 'map.slab')!;
      const { key, lay } = given.laying(frame, slab);
      expect(key).toBe(layout);
      expect(given.laying(frame, slab).lay, 'one laying for a layout').toBe(lay);
      for (const city of Object.values(ANCHOR_POINTS_DEG)) {
        const at = landGrid(grid, city.lat, city.lon);
        const laid = lay(at.x, at.y);
        const dot = mapGround(config, layout, city.lat, city.lon);
        expect(Math.hypot(laid[0] - dot[0], laid[1] - dot[2]), `${layout} ${city.lat}, ${city.lon}`).toBeLessThan(WITHIN_M);
      }
    }
  });
});

describe('the two slabs', () => {
  it('the Map\'s is the part the land is hung on, and Storm\'s piece is a part of its own', () => {
    for (const layout of LAYOUTS) {
      expect(frameOf('map', layout).objects.find((object) => object.id === 'map.slab')!.part).toBe('map-slab');
      expect(frameOf('storm', layout).objects.find((object) => object.id === 'storm.slab')!.part).toBe('storm-slab');
      expect(frameOf('storm', layout).objects.some((object) => object.part === 'map-slab')).toBe(false);
    }
  });
});
