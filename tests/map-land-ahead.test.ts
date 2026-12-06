// THE LAND'S READ AHEAD (the lead's ruling of Dec 6, 2026, 11:40 AM MT: "Warming the land's read at idle: allowed, after Now's
// first frame, only while idle, never in a move"): `MapLandGiven.ahead` of src/scenes/map/land.ts, handed every frame the world
// has drawn. Here: when it begins, that it asks for each of the land's files once (four since the land's small first body) and the drawer's own read then asks
// for none, that a capture page never begins it, and that a read ahead that failed is forgotten.
// And the lead's line of 1:32 PM MT (DATA 6.4, line 637): with the read ahead on, a load of Now that never opens the Map asks for
// no file under a layer's folder; the grid's meta of the data's set is read by the drawer at the Map's opening, not ahead.
// What it costs Now's frames and what it saves the Map's first visit is measured on a built page, not here (kit/sheets/stage.md, 40).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { frameAtRest, mapLandGiven } from '../src/scenes/map/land';
import { DENVER_DEG, LAND_AHEAD_REST_FRAMES } from '../src/scenes/map/settings';
import { loadLand } from '../src/world/land/baked';
import { LAND_FILES } from '../src/world/land/settings';
import { readJson, ROOT } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const repoFile = async (path: string): Promise<unknown> => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
/** The land's files, by the sheet's own names: the sheet, the country's two pictures and the small first body's one (four since the land's first body; the name is kept). */
const THE_THREE = ['land/first.png', 'land/land.json', 'land/lines.png', 'land/relief.png'];

function frameOf(route: string, capture: boolean): WorldFrame {
  const size = config.sizes.desktop;
  return stageFrame({
    address: parseAddress(`/${route}`, config),
    format: { layout: 'desktop', width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: capture ? 'final' : 'high', capture, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: DENVER_DEG.lat, lonDeg: DENVER_DEG.lon, heightM: 1609, utcOffsetMinutes: -360 },
    config,
    values: null,
  });
}
/** The frame with its first object in a move. */
function moving(frame: WorldFrame): WorldFrame {
  const [first, ...rest] = frame.objects;
  return { ...frame, objects: [{ ...first!, arrival: { way: 'form', share: 0.5, vapour: 0.5, glass: 0.5, opacity: 1, weatherBorn: false } }, ...rest] };
}
/** A reader of the app's own files that counts what it was asked, and fails the paths it is told to. */
function counted(fails: Set<string> = new Set()) {
  const asked: string[] = [];
  const file = async (path: string): Promise<Uint8Array> => {
    asked.push(path);
    if (fails.has(path)) throw new Error(`no ${path}`);
    return new Uint8Array(readFileSync(join(ROOT, 'public', path)));
  };
  return { asked, file };
}
/** A reader of the shipped set that counts what it was asked. */
function countedShipped() {
  const asked: string[] = [];
  return { asked, shipped: async (path: string): Promise<unknown> => { asked.push(path); return repoFile(path); } };
}
/** Lets every read begun so far come or fail. */
const settle = async (): Promise<void> => { for (let turn = 0; turn < 50; turn++) await new Promise((resolve) => setImmediate(resolve)); };

describe('the land\'s read ahead', () => {
  const now = frameOf('now', false);

  it('knows a frame at rest from a frame of a move', () => {
    expect(now.objects.length).toBeGreaterThan(0);
    expect(frameAtRest(now)).toBe(true);
    expect(frameAtRest(moving(now))).toBe(false);
    expect(frameAtRest({ ...now, skyFrom: {} as NonNullable<WorldFrame['skyFrom']> })).toBe(false);
  });

  it('begins after the named run of frames at rest and not one frame sooner, and asks for each of the three files once', async () => {
    const reader = counted();
    const set = countedShipped();
    const given = mapLandGiven(config, { file: reader.file, shipped: set.shipped });
    for (let frame = 1; frame < LAND_AHEAD_REST_FRAMES; frame++) given.ahead(now);
    expect(given.aheadInfo()).toEqual({ restFrames: LAND_AHEAD_REST_FRAMES - 1, begun: false, held: [] });
    expect(reader.asked).toEqual([]);
    given.ahead(now);
    expect(given.aheadInfo().begun).toBe(true);
    await settle();
    expect([...reader.asked].sort()).toEqual(THE_THREE);
    expect(given.aheadInfo().held).toEqual(THE_THREE);
    // The drawer's own read, at the Map's opening: the land whole, the grid with it, and nothing more asked of the network.
    const land = await loadLand(given.read);
    expect(land.relief.width).toBe(land.sheet.country.width);
    expect(given.fields(now)).not.toBeNull();
    expect([...reader.asked].sort()).toEqual(THE_THREE);
    // And never begun twice.
    for (let frame = 0; frame < LAND_AHEAD_REST_FRAMES * 2; frame++) given.ahead(now);
    await settle();
    expect(reader.asked.length).toBe(THE_THREE.length);
  });

  it('a load of Now that never opens the Map asks for no file under a layer\'s folder: the land\'s own three and nothing of the data\'s set (DATA 6.4)', async () => {
    const reader = counted();
    const set = countedShipped();
    const given = mapLandGiven(config, { file: reader.file, shipped: set.shipped });
    for (let frame = 0; frame < LAND_AHEAD_REST_FRAMES * 4; frame++) given.ahead(now);
    await settle();
    expect(given.aheadInfo().held).toEqual(THE_THREE);
    // Every file asked is the land's own, under the app's `land/` folder: no layer's file, no `index.json`, no meta of the set.
    for (const path of reader.asked) expect(path.startsWith(LAND_FILES.folder), path).toBe(true);
    expect(reader.asked.some((path) => path.endsWith('index.json'))).toBe(false);
    expect(set.asked).toEqual([]);
    expect(given.fields(now)).toBeNull();
    // The Map opened: the drawer's read brings the grid's meta, once, however often the sheet is read.
    await loadLand(given.read);
    await given.read(LAND_FILES.sheet);
    expect(set.asked).toHaveLength(1);
    expect(set.asked[0]).toMatch(/\/meta\.json$/);
    expect(given.fields(now)).not.toBeNull();
  });

  it('counts the run anew after a frame of a move: never begun in a move, nor on the rest frames a move parts', () => {
    const reader = counted();
    const given = mapLandGiven(config, { file: reader.file, shipped: repoFile });
    for (let frame = 1; frame < LAND_AHEAD_REST_FRAMES; frame++) given.ahead(now);
    given.ahead(moving(now));
    expect(given.aheadInfo().restFrames).toBe(0);
    for (let frame = 0; frame < LAND_AHEAD_REST_FRAMES * 3; frame++) given.ahead(moving(now));
    for (let frame = 1; frame < LAND_AHEAD_REST_FRAMES; frame++) given.ahead(now);
    expect(given.aheadInfo().begun).toBe(false);
    expect(reader.asked).toEqual([]);
  });

  it('never begins on a capture page: a film frame and a check read the land when the slab is first drawn, as before', () => {
    const reader = counted();
    const given = mapLandGiven(config, { file: reader.file, shipped: repoFile });
    const still = frameOf('now', true);
    for (let frame = 0; frame < LAND_AHEAD_REST_FRAMES * 3; frame++) given.ahead(still);
    expect(given.aheadInfo()).toEqual({ restFrames: 0, begun: false, held: [] });
    expect(reader.asked).toEqual([]);
  });

  it('forgets a read ahead that failed: the drawer asks anew, and is not handed the failure', async () => {
    const fails = new Set(['land/relief.png']);
    const reader = counted(fails);
    const given = mapLandGiven(config, { file: reader.file, shipped: repoFile });
    for (let frame = 0; frame < LAND_AHEAD_REST_FRAMES; frame++) given.ahead(now);
    await settle();
    expect(given.aheadInfo().held).not.toContain('land/relief.png');
    fails.clear();
    const land = await loadLand(given.read);
    expect(land.relief.width).toBe(land.sheet.country.width);
    expect(reader.asked.filter((path) => path === 'land/relief.png').length).toBe(2);
    expect(reader.asked.filter((path) => path === LAND_FILES.sheet).length).toBe(1);
  });
});
