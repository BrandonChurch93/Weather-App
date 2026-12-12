// THE LAND'S DOOR BEHIND THE PRELOADER (src/world/land/index.ts and storm.ts, `warmBuffers`; the world's seam,
// src/world/index.ts; kit/FAULTS.md 149; D312; kit/03-METHOD.md part 16): one call does one counted piece and says
// "more" while a piece is left; when it says no more, the first frame that holds the slab and every step of level after
// it make nothing. The glass is not drawn here: its dress is stood in for by one that counts.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

/** What a dress was asked with: the words that choose its programs (the names of its options, of its top's and of the top's light), its top's size and pictures, its triangles. */
type Asked = { triangles: number; words: string; size: readonly number[] | null; normal: unknown; light: unknown };
const made = vi.hoisted(() => ({ dresses: 0, lines: 0, warmed: 0, programs: 0, asked: [] as Asked[] }));
vi.mock('../src/world/land/valleys', async (real) => ({
  ...(await real<typeof import('../src/world/land/valleys')>()),
  drawValleys: (_renderer: unknown, of: { index: Uint32Array | Uint16Array }) => {
    made.lines += 1;
    let warmed = false;
    return { pieces: 0, triangles: of.index.length / 3, draw: () => undefined, warm: () => { if (warmed) return false; warmed = true; made.warmed += 1; return true; }, dispose: () => undefined };
  },
}));
vi.mock('../src/world/glass/dress', () => ({
  GLASS_PASSES: ['a', 'b', 'c'],
  dressGlass: (_renderer: unknown, mesh: { indices: Uint32Array }, options: Record<string, unknown> & { slabTop?: Record<string, unknown> & { size: readonly number[]; normal: unknown; light?: Record<string, unknown> & { picture: unknown } } }) => {
    made.dresses += 1;
    const names = (of?: object): string => (of ? Object.keys(of).sort().join(' ') : 'none');
    made.asked.push({ triangles: mesh.indices.length / 3, words: `${names(options)} | ${names(options.slabTop)} | ${names(options.slabTop?.light)}`, size: options.slabTop?.size ?? null, normal: options.slabTop?.normal, light: options.slabTop?.light?.picture });
    // The dress's door as the glass has it: one program a call, three to a dress, true while one is left.
    let met = 0;
    const warmBuffers = (): boolean => { if (met >= 3) return false; met += 1; made.programs += 1; return met < 3; };
    return { draw: (pass: { seen: number[] }) => { pass.seen.push(mesh.indices.length / 3); return true; }, warmBuffers, dispose: () => undefined };
  },
}));

import { landGrid, landPart, type LandGiven } from '../src/world/land/index';
import { grownLay, layStretch } from '../src/world/land/piece';
import { doorPiece } from '../src/world/land/door';
import { MESH_STEP_TEXELS, NIGHT, SLAB_STEP, STORM_SLAB, TOP_PICTURE, WARM } from '../src/world/land/settings';
import { pieceBoxOf, stormSlabPart, type StormSlabGiven } from '../src/world/land/storm';
import { CITIES, fields, rectangle, ROOT, testLay } from './land-shared';

const lay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
const object = { at: { position: [0, 0.05, 0], scale: [1, 1, 1] }, box: [3, 0.04, 2] };
const read = (path: string) => Promise.resolve(new Uint8Array(readFileSync(join(ROOT, 'public', path))));
const sum = (list: number[]): number => list.reduce((all, one) => all + one, 0);
type Door = { warmBuffers(renderer: unknown, layout: string, frame?: undefined, step?: 'empty' | 'fill'): boolean | 'wait' | void };
// Who the walk's calls hand their pictures to (none: the door stores nothing), and the step word they carry.
const walk: { renderer: unknown; step?: 'empty' | 'fill' } = { renderer: null };
/** A renderer that only counts: the pictures handed to it since `taken()` was last read, as [width, height, numbers laid in]. */
function counting(): { renderer: unknown; taken(): [number, number, boolean][] } {
  let handed: [number, number, boolean][] = [];
  return { renderer: { initTexture: (picture: { image: { width: number; height: number }; source: { dataReady: boolean } }) => { handed.push([picture.image.width, picture.image.height, picture.source.dataReady]); } }, taken: () => { const all = handed; handed = []; return all; } };
}

/** The door called until it says no more: the calls it took, how many of them answered `'wait'`, and the longest of them by this machine's clock, ms. `between`: done after every call that left more (a live frame, drawn in turn with the door). */
async function through(drawer: object, layout: string, settled: () => Promise<void> | null, between?: (call: number) => void): Promise<{ calls: number; waits: number; longestMs: number; longestAt: number }> {
  let calls = 0, waits = 0, longestMs = 0, longestAt = 0;
  for (;;) {
    const from = performance.now();
    const answer = (drawer as Door).warmBuffers(walk.renderer, layout, undefined, walk.step), more = answer === true || answer === 'wait';
    const took = performance.now() - from;
    calls += 1;
    if (answer === 'wait') waits += 1;
    if (took > longestMs) { longestMs = took; longestAt = calls; }
    if (!more) return { calls, waits, longestMs, longestAt };
    if (calls > 20_000) throw new Error('the door never ended');
    // The first call asks for the files: the caller gives way, and they come.
    if (calls === 1) await settled();
    between?.(calls);
  }
}

describe('the land\'s door behind the preloader', () => {
  it('the Map on iPhone: the door makes the body and each lighter one in counted pieces; the first frame and a step of level then make nothing', async () => {
    const given: LandGiven = {
      read, fields: () => ({ grid: fields.grid, rectangle }), laying: () => ({ key: 'one', lay }), first: 'none',
      layingOf: () => ({ key: 'one', lay, fields: { grid: fields.grid, rectangle }, wallM: object.at.position[1]! + object.box[1]! / 2 }),
    };
    const drawer = landPart(given)({ renderer: null } as never);
    const before = made.dresses, programs = made.programs;
    // The files on their way: a call makes nothing and answers the seam's `'wait'`, as often as it is asked.
    for (let asked = 0; asked < 3; asked += 1) expect((drawer as unknown as Door).warmBuffers(null, 'iphone')).toBe('wait');
    expect(made.dresses - before).toBe(0);
    const door = await through(drawer, 'iphone', () => drawer.settled!());
    // The files in: no call waits again (the one that did is the walk's first, before the caller gave way).
    expect(door.waits).toBe(1);
    // The dress's door: each of the six dresses and the two holders met until it says no more, three programs each.
    expect(made.programs - programs).toBe(24);
    console.log(`the Map's door on iPhone: ${door.calls} calls, the longest ${door.longestMs.toFixed(1)} ms (call ${door.longestAt})`);
    // More calls than pieces: the reading and each body are made over many calls.
    expect(door.calls).toBeGreaterThan(40);
    // The body and its two lighter ones, two dresses each, and the two holders (kept for the drawer's life).
    expect(made.dresses - before).toBe(8);
    const info = () => drawer.info!() as { lighter: number[]; step: number; drawn: number };
    expect(info().lighter).toEqual([SLAB_STEP.iphone.medium, SLAB_STEP.iphone.low]);
    // A call after the end does nothing.
    expect((drawer as unknown as Door).warmBuffers(null, 'iphone')).toBe(false);
    expect(made.dresses - before).toBe(8);
    // The first live frame that holds the slab draws the country's own body whole, and each level its own: nothing is made.
    const frame = (tier: string): number[] => {
      const seen: number[] = [];
      for (const name of ['a', 'b', 'c']) drawer.draw({ name, objects: [object], frame: { format: { capture: false, pixelRatio: 1, layout: 'iphone', tier }, motionBars: 10 }, seen } as never);
      return seen;
    };
    const high = sum(frame('high')), medium = sum(frame('medium')), low = sum(frame('low'));
    expect(high).toBeGreaterThan(100_000);
    expect(medium).toBeLessThan(high * 0.62);
    expect(low).toBeLessThan(high * 0.27);
    expect(info().step).toBe(SLAB_STEP.iphone.low);
    expect(made.dresses - before).toBe(8);
  }, 120_000);

  // THE DOOR AND THE LIVE FRAMES EACH KEEP THEIR OWN MAKING (kit/FAULTS.md 149; the lead's ruling of Dec 7, 2026, 3:22 PM
  // MT). With one making in hand between them, a door asked for the country's own body and live frames that wanted the
  // small first one began each other's again call after call, and the door never ended.
  it('the Map at a new layout, the door\'s calls and live frames in turn: the door ends, in no more calls than alone; then a step with no frame: no more numbers handed in a call, no dress met before the body is whole', async () => {
    const wallM = object.at.position[1]! + object.box[1]! / 2;
    const given: LandGiven = {
      read, fields: () => ({ grid: fields.grid, rectangle }), laying: (frame) => ({ key: frame.format.layout, lay }),
      layingOf: (layout) => ({ key: layout, lay, fields: { grid: fields.grid, rectangle }, wallM }),
    };
    const drawer = landPart(given)({ renderer: null } as never);
    const count = counting(), texels = (): number => sum(count.taken().map(([width, height]) => width * height));
    walk.renderer = count.renderer;
    let most = 0;
    const alone = await through(drawer, 'iphone', () => drawer.settled!(), () => { most = Math.max(most, texels()); });
    // The small first body's file is in: a live frame of a layout with no body yet wants the first body, not the door's.
    for (let turns = 0; !(drawer.info!() as { firstRead: boolean }).firstRead; turns += 1) { if (turns > 100) throw new Error('the first body\'s file never came'); await new Promise((done) => setTimeout(done, 0)); }
    const live = (layout: string): void => { for (const name of ['a', 'b', 'c']) drawer.draw({ name, objects: [object], frame: { format: { capture: false, pixelRatio: 1, layout, tier: 'high' }, motionBars: 10, objects: [] }, seen: [] } as never); };
    const dresses = made.dresses;
    const turn = await through(drawer, 'ipad', () => null, () => live('ipad'));
    console.log(`the Map's door at a new layout: ${alone.calls} calls alone on iPhone (the reading among them), ${turn.calls} on iPad in turn with live frames`);
    expect(turn.waits).toBe(0);
    expect(turn.calls).toBeLessThanOrEqual(alone.calls);
    // The country's own body stands, with the lighter ones of the layout: the frames' first body is gone with it.
    const info = drawer.info!() as { first: boolean; lighter: number[] };
    expect(info.first).toBe(false);
    expect(info.lighter).toEqual([SLAB_STEP.ipad.low]);
    expect(made.dresses - dresses).toBeGreaterThanOrEqual(2 + 2 * info.lighter.length);
    // THE COUNTED SLICES AT A STEP OF LAYOUT (the lead's rulings of Dec 7, 2026, 3:22 PM and 5:16 PM MT): the door alone,
    // back on iPhone, is bounded by what the land's own calls do, their count and the numbers they hand the renderer,
    // and by no clock (a call's time on a page is the card's, not the land's).
    texels();
    const programs = made.programs, before = made.dresses, whole = 2 + 2 * new Set(Object.values(SLAB_STEP.iphone).filter((level) => level !== MESH_STEP_TEXELS)).size;
    let mostAtStep = 0, early = 0;
    const step = await through(drawer, 'iphone', () => null, () => { mostAtStep = Math.max(mostAtStep, texels()); if (made.programs > programs && made.dresses - before < whole) early += 1; });
    walk.renderer = null;
    console.log(`the Map's door at a step of layout: ${step.calls} calls; the most handed in a call ${mostAtStep} texels, ${most} in the first walk`);
    expect(most).toBe(TOP_PICTURE.size[0] * TOP_PICTURE.size[1]);
    expect(step.waits).toBe(0);
    expect(step.calls).toBeLessThanOrEqual(alone.calls);
    expect(mostAtStep).toBeLessThanOrEqual(most);
    expect(early).toBe(0);
    expect(made.dresses - before).toBe(whole);
  }, 120_000);

  it('a call\'s piece: the settings\' count of slices, by no clock; the work\'s end ends the call', () => {
    let done = 0;
    expect(doorPiece(() => { done += 1; return false; })).toBe(false);
    expect(done).toBe(WARM.doorSlices);
    done = 0;
    expect(doorPiece(() => { done += 1; return true; })).toBe(true);
    expect(done).toBe(1);
  });

  it('with no laying told for the layout the door reads the ground, makes no body and says no more', async () => {
    const drawer = landPart({ read, fields: () => ({ grid: fields.grid, rectangle }), laying: () => ({ key: 'one', lay }), first: 'none' })({ renderer: null } as never);
    const before = made.dresses;
    const door = await through(drawer, 'desktop', () => drawer.settled!());
    expect(door.calls).toBeGreaterThan(3);
    expect(made.dresses).toBe(before);
    expect((drawer.info!() as { ahead: boolean }).ahead).toBe(true);
  }, 60_000);

  it('a read that fails: the door says no more', async () => {
    const drawer = landPart({ read: () => Promise.reject(new Error('gone')), fields: () => null, laying: () => ({ key: 'one', lay }), first: 'none' })({ renderer: null } as never);
    expect((drawer as unknown as Door).warmBuffers(null, 'desktop')).toBe('wait');
    await drawer.settled!();
    expect((drawer as unknown as Door).warmBuffers(null, 'desktop')).toBe(false);
  });

  it('the Storm\'s slab: the one body in counted pieces, then each body of lines once; a frame at any level then makes nothing', async () => {
    const at = landGrid(fields.grid, CITIES.atlanta.latitude, CITIES.atlanta.longitude);
    const rod = 0.48 / (50000 * 0.3048);
    const grown = grownLay(lay, at, rod / (layStretch(lay, rectangle) / fields.grid.cellMetres), [0, 0]);
    const slab = { at: { position: [0, 0.015, -0.9], scale: [1, 1, 1], rotation: [0, -3.6, 0] }, box: [7.2, 0.03, 3.4] };
    let reads = 0;
    const given: StormSlabGiven = {
      read: (path) => { reads += 1; return read(path); }, fields: () => ({ grid: fields.grid, rectangle }), laying: () => ({ key: 'one', lay: grown }),
      layingOf: () => ({ key: 'one', lay: grown, fields: { grid: fields.grid, rectangle }, box: pieceBoxOf(slab as never), wallM: slab.at.position[1]! + slab.box[1]! / 2 }),
    };
    const drawer = stormSlabPart(given)({ renderer: null } as never);
    const dresses = made.dresses, lines = made.lines, warmed = made.warmed, programs = made.programs, from = made.asked.length;
    // ASKED EMPTY FIRST (the holders, as the Map's below): the sheen's picture stored with no numbers, a holder of each
    // side and one of each of the four kinds of line, and no file asked.
    const count = counting(), sheen = [STORM_SLAB.light.size[0], STORM_SLAB.light.size[1]];
    Object.assign(walk, { renderer: count.renderer, step: 'empty' });
    const empty = await through(drawer, 'iphone', () => null);
    expect([empty.waits, reads, (drawer.info!() as { asked: boolean }).asked]).toEqual([0, 0, false]);
    expect(count.taken()).toEqual([[...sheen, false]]);
    expect([made.dresses - dresses, made.lines - lines, made.programs - programs]).toEqual([2, 5, 6]);
    // The files on their way: a call makes nothing and answers the seam's `'wait'`, as often as it is asked.
    for (let asked = 0; asked < 3; asked += 1) expect((drawer as unknown as Door).warmBuffers(null, 'iphone')).toBe('wait');
    expect(made.dresses - dresses).toBe(2);
    expect(made.lines - lines).toBe(5);
    walk.step = 'fill';
    const door = await through(drawer, 'iphone', () => drawer.settled!());
    Object.assign(walk, { renderer: null, step: undefined });
    // The body's own two pictures of its top (its size follows the box), and its sheen laid into the kept picture.
    const handed = count.taken();
    expect(handed.length).toBe(3);
    expect(handed.filter((one) => one[0] === sheen[0] && one[1] === sheen[1])).toEqual([[...sheen, true]]);
    // The body's dresses are asked with the holders' words, so they are drawn by the holders' programs.
    const [front, under, bodyFront, bodyUnder] = made.asked.slice(from);
    expect([front!.triangles, under!.triangles]).toEqual([1, 1]);
    expect([bodyFront!.words, bodyUnder!.words]).toEqual([front!.words, under!.words]);
    expect(bodyFront!.light).toBe(front!.light);
    // The files in: no call waits again (the one that did is the walk's first, before the caller gave way).
    expect(door.waits).toBe(1);
    // The dress's door: the body's two dresses and the two holders met until each says no more, three programs each.
    expect(made.programs - programs).toBe(12);
    console.log(`the Storm's door on iPhone: ${door.calls} calls, the longest ${door.longestMs.toFixed(1)} ms (call ${door.longestAt})`);
    // The holders (kept for the drawer's life): two dresses, and a body of one ribbon for each of the five kinds of line.
    // The body's own lines: five bodies (the shore's line the fifth), the valleys' and their light side's each ONE for every level's cuts (kit/FAULTS.md 149).
    expect(made.dresses - dresses).toBe(4);
    expect(made.lines - lines).toBe(5 + 5);
    // Every body of lines was met by the door, each once.
    expect(made.warmed - warmed).toBe(5 + 5);
    expect(door.calls).toBeGreaterThan(4 + 40);
    for (const tier of ['high', 'medium', 'low']) {
      const seen: number[] = [];
      for (const name of ['a', 'b', 'c']) drawer.draw({ name, objects: [slab], frame: { format: { capture: false, pixelRatio: 1, layout: 'iphone', tier }, motionBars: 10 }, seen, camera: null } as never);
      expect(seen.length).toBe(3);
    }
    expect(made.dresses - dresses).toBe(4);
    expect(made.lines - lines).toBe(5 + 5);
    // THE DOOR'S OWN MAKING (as the Map's): at a new layout, a live frame between every two calls whose slab is in a
    // move (another box each frame, which begins no body of its own: tests/land-storm-step.test.ts): the door ends, in no more calls than alone.
    const moved = (call: number): void => {
      for (const name of ['a', 'b', 'c']) drawer.draw({ name, objects: [{ ...slab, at: { ...slab.at, position: [call * 0.001, 0.015, -0.9] } }], frame: { format: { capture: false, pixelRatio: 1, layout: 'ipad', tier: 'high' }, motionBars: 10 }, seen: [], camera: null } as never);
    };
    const turn = await through(drawer, 'ipad', () => null, moved);
    console.log(`the Storm's door at a new layout: ${door.calls} calls alone on iPhone, ${turn.calls} on iPad in turn with live frames in a move`);
    expect(turn.waits).toBe(0);
    expect(turn.calls).toBeLessThanOrEqual(door.calls);
    // The new layout's body: two dresses more, and no holder again.
    expect(made.dresses - dresses).toBe(6);
  }, 120_000);

  // THE HOLDERS (src/world/land/door.ts, HOLDER; kit/03-METHOD.md part 16; kit/FAULTS.md 149; the lead's rulings of Dec 7,
  // 2026, 3:08 PM and 3:12 PM MT). Behind the cover a slab not in the frame is asked with `'empty'`: the pictures kept
  // for the drawer's life are stored with no numbers and a holder of every program is made, with no file asked. `'fill'`
  // then makes the body: by the holders' words, so by their programs, and into the kept pictures.
  it('the top\'s pictures are kept at the size the ground was read at', () => {
    const sheet = JSON.parse(readFileSync(join(ROOT, 'public', 'land', 'land.json'), 'utf8')) as { country: { width: number; height: number } };
    expect([...TOP_PICTURE.size]).toEqual([sheet.country.width, sheet.country.height]);
  });

  it('the Map asked empty: the kept pictures stored with no numbers and the holders made, no file asked; fill makes the body by the holders\' words, into the kept pictures', async () => {
    let reads = 0;
    const given: LandGiven = {
      read: (path) => { reads += 1; return read(path); }, fields: () => ({ grid: fields.grid, rectangle }), laying: () => ({ key: 'one', lay }), first: 'none',
      layingOf: () => ({ key: 'one', lay, fields: { grid: fields.grid, rectangle }, wallM: object.at.position[1]! + object.box[1]! / 2 }),
      underSun: () => ({ latDeg: 10, lonDeg: -100 }),
    };
    const drawer = landPart(given)({ renderer: null } as never);
    const count = counting(), dresses = made.dresses, programs = made.programs, from = made.asked.length;
    const top = [TOP_PICTURE.size[0], TOP_PICTURE.size[1]], light = [NIGHT.picture[0], NIGHT.picture[1]];
    Object.assign(walk, { renderer: count.renderer, step: 'empty' });
    try {
      const empty = await through(drawer, 'iphone', () => null);
      expect(empty.waits).toBe(0);
      expect(reads).toBe(0);
      expect((drawer.info!() as { asked: boolean }).asked).toBe(false);
      // The top's two pictures and the light's, each stored with no numbers; a holder of each side, three programs each.
      expect(count.taken()).toEqual([[...top, false], [...top, false], [...light, false]]);
      expect(made.dresses - dresses).toBe(2);
      expect(made.programs - programs).toBe(6);
      // A picture a call, the towns' holder (no renderer here: it makes nothing), a program a call, and the call that finds none left.
      expect(empty.calls).toBe(3 + 1 + 6 + 1);
      walk.step = 'fill';
      const fill = await through(drawer, 'iphone', () => drawer.settled!());
      expect(fill.waits).toBe(1);
      expect(reads).toBeGreaterThan(0);
      // The body and its two lighter ones, and no holder again; the body's numbers laid into the three kept pictures.
      expect(made.dresses - dresses).toBe(8);
      expect(count.taken()).toEqual([[...top, true], [...top, true], [...light, true]]);
    } finally { Object.assign(walk, { renderer: null, step: undefined }); }
    // A body's dress is asked with its holder's words, and its top is the kept pictures at the size the setting names.
    const [front, under, ...bodies] = made.asked.slice(from);
    expect([front!.triangles, under!.triangles]).toEqual([1, 1]);
    expect(new Set(bodies.map((one) => one.words))).toEqual(new Set([front!.words, under!.words]));
    for (const one of bodies.filter((body) => body.size)) {
      expect(one.words).toBe(front!.words);
      expect([...one.size!]).toEqual(top);
      expect(one.normal).toBe(front!.normal);
      expect(one.light).toBe(front!.light);
    }
  }, 120_000);
});
