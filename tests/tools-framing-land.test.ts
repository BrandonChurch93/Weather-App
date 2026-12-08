// The Map's rows of the measuring tool (tools/framing.mjs, rows 09 to 12) box THE LAND, not the stand-in rectangle that holds it
// (the lead's ruling of Dec 8, 2026, 8:46 AM MT, way (a)): the kit's box is the picture's land ("slab 176 to 1188 by about 241 to
// 676", kit/spec/MOTION.md line 1365), and the staged `map.slab` is the rectangle around the land's rim, wider than the land at
// its corners. The land's extreme points are not in the page: they live beside the tool, tools/lib/framing-land.json, in the
// slab's own metres, and the tool takes them through the staged slab and the staged camera.
//
// This file keeps that json from rotting. It recomputes the points from the land's own data, by the land's own way:
//   - the outline is THE DRAWN BODY's (the lead's mend of Dec 8, 2026, 9:36 AM MT, from the land's reading): the page cuts
//     the body on the softened coast, `public/land/read/coasts.png` (`land.json`, `read.coast`: two bytes a texel, the high
//     first, on its offset and step), and a texel is body where that reads over 0. The raw outline of `lines.png` is NOT
//     the drawn one: it carries the Florida Keys, which the softened coast drops, so the land's foot was boxed on Key West
//     where nothing is drawn. The texels of the body that touch a texel outside it, each at its own middle;
//     A LIMIT: the body is read here as whole texels, each at its middle; the page's mesh cuts along the 0 line between
//     texels, so a point of the json may stand up to about half a texel from the edge that is drawn;
//   - a texel to the fields' grid (`gridOfTexel` over the rectangle the land's pictures cover), then the stage's ONE function
//     (`mapLandLay`, src/scenes/map/land.ts) to the stage's metres;
//   - at two levels: the slab's top face and its foot, which is the resting water (the near wall's foot as it is seen);
//   - each seen by the staged camera (tests/camera-shared.ts `seenUnderPitch`, the camera tests' own).
// On each layout the four that reach farthest (left, right, top, foot) are the land's extreme points. The relief over the top
// face is NOT counted (the land's highest point stands 0.0135 of its width over the top, inland).
//
// To write the json again after the land or its laying changes: FRAMING_LAND_WRITE=1 npx vitest run tests/tools-framing-land.test.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { mapLandGiven, mapLandLay } from '../src/scenes/map/land';
import { loadLandWhole } from '../src/world/land/index';
import { gridOfTexel } from '../src/world/land/projection';
import { LAND_FILES } from '../src/world/land/settings';
// @ts-expect-error a plain Node module of the helper commands
import { SCREENS as TOOL_SCREENS } from '../tools/lib/framing-screens.mjs';
// @ts-expect-error a plain Node module of the helper commands
import { heroBox as toolHeroBox, landPoints, objectBox } from '../tools/lib/framing-box.mjs';
import { LAYOUTS, config, seenUnderPitch, staged } from './camera-shared';
import { ROOT } from './helpers';

interface ToolScreen { n: number; label: string; route: string; key: string; hero: RegExp; land?: boolean }
interface Sides { x0: number; x1: number; y0: number; y1: number }
interface LandPoint { sets: string[]; at: [number, number, number] }
const SIDES = ['x0', 'x1', 'y0', 'y1'] as const;
const DEG = Math.PI / 180;
const JSON_FILE = join(ROOT, 'tools', 'lib', 'framing-land.json');
/** A point of the json is written to a tenth of a millimetre of the stage (0.03 px on the widest view). */
const round = (n: number): number => Math.round(n * 1e4) / 1e4;

const screens = TOOL_SCREENS as ToolScreen[];
const mapScreens = screens.filter((screen) => screen.route === '/map');
const repoFile = async (path: string): Promise<unknown> => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
const publicFile = async (path: string): Promise<Uint8Array> => new Uint8Array(readFileSync(join(ROOT, 'public', path)));

/** The land's whole box as each layout's staged camera sees it, CSS px, from every texel of its outline. */
const whole = {} as Record<Layout, Sides>;
/** The extreme points, recomputed: in the slab's own metres, each with the sides it sets. */
let recomputed: LandPoint[] = [];
let outlineTexels = 0;
/** Every texel of the drawn body's outline at the slab's two levels, in the slab's own metres as the json writes them, by layout. */
const drawn = {} as Record<Layout, Set<string>>;

beforeAll(async () => {
  const land = await loadLandWhole(publicFile);
  const given = mapLandGiven(config, { file: publicFile, shipped: repoFile });
  await given.read(LAND_FILES.sheet);
  const { grid, rectangle } = given.fields({} as WorldFrame)!;
  const { width, height } = land.sheet.country;
  if (!land.read) throw new Error("the land's reading (public/land/read/) was not loaded: the drawn body cannot be told");
  const coasts = land.read.coasts.data;
  const { offsetTexels, stepTexels } = land.sheet.read!.coast;
  const isLand = (u: number, v: number): boolean => u >= 0 && v >= 0 && u < width && v < height && offsetTexels + stepTexels * (coasts[(v * width + u) * 2]! * 256 + coasts[(v * width + u) * 2 + 1]!) > 0;
  const outline: { x: number; y: number }[] = [];
  for (let v = 0; v < height; v += 1) for (let u = 0; u < width; u += 1) {
    if (!isLand(u, v) || (isLand(u - 1, v) && isLand(u + 1, v) && isLand(u, v - 1) && isLand(u, v + 1))) continue;
    outline.push(gridOfTexel(rectangle, width, height, u + 0.5, v + 0.5));
  }
  outlineTexels = outline.length;

  const found = new Map<string, LandPoint>();
  for (const layout of LAYOUTS) {
    const frame = staged('/map', layout);
    const slab = frame.objects.find((object) => object.id === 'map.slab')!;
    const lay = mapLandLay(config, layout, grid);
    const half = (slab.box[1] * slab.at.scale[1]) / 2;
    const turn = slab.at.rotation[1] * DEG;
    const box: Sides = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    const far = {} as Record<(typeof SIDES)[number], [number, number, number]>;
    drawn[layout] = new Set<string>();
    for (const point of outline) {
      const [x, z] = lay(point.x, point.y);
      for (const up of [half, -half]) {
        const [px, py] = seenUnderPitch(frame, layout, [x, slab.at.position[1] + up, z]);
        // The stage's metres to the slab's own: from its middle, turned back about the upright.
        const [dx, dz] = [x - slab.at.position[0], z - slab.at.position[2]];
        const own: [number, number, number] = [dx * Math.cos(turn) - dz * Math.sin(turn), up, dx * Math.sin(turn) + dz * Math.cos(turn)];
        drawn[layout].add(own.map(round).join(' '));
        if (px < box.x0) { box.x0 = px; far.x0 = own; }
        if (px > box.x1) { box.x1 = px; far.x1 = own; }
        if (py < box.y0) { box.y0 = py; far.y0 = own; }
        if (py > box.y1) { box.y1 = py; far.y1 = own; }
      }
    }
    whole[layout] = box;
    for (const side of SIDES) {
      const at = far[side].map(round) as [number, number, number];
      const key = at.join(' ');
      const one = found.get(key) ?? { sets: [], at };
      one.sets.push(`${layout} ${side}`);
      found.set(key, one);
    }
  }
  recomputed = [...found.values()].sort((a, b) => a.at[0] - b.at[0] || a.at[2] - b.at[2] || a.at[1] - b.at[1]);

  if (process.env.FRAMING_LAND_WRITE === '1') {
    const sheet = {
      note: "The land's extreme points on the Map, for the measuring tool's rows 09 to 12 (tools/framing.mjs; the lead's ruling of Dec 8, 2026, 8:46 AM MT). Not shipped. Written by tests/tools-framing-land.test.ts with FRAMING_LAND_WRITE=1 and held by the same file: it recomputes them from the land's data.",
      from: "public/land/read/coasts.png, the softened coast the page cuts the body on: over 0 is the drawn body; the outline's texels laid by mapLandLay (src/scenes/map/land.ts) at the slab's top face and at its foot, the resting water",
      frame: "metres from the middle of the staged box map.slab, in its own turned frame: [east along its width, up, toward the camera across its depth]",
      sets: 'the sides of the land\'s box each point sets as the staged camera sees it: "<layout> <side>"',
      points: recomputed,
    };
    writeFileSync(JSON_FILE, `${JSON.stringify(sheet, null, 2).replace(/\[\n\s+(-?[\d.]+),\n\s+(-?[\d.]+),\n\s+(-?[\d.]+)\n\s+\]/g, '[$1, $2, $3]')}\n`);
  }
});

describe("the framing tool's land on the Map", () => {
  it('the Map\'s four rows, and no other, box the land', () => {
    expect(mapScreens.map((screen) => screen.n)).toEqual([9, 10, 11, 12]);
    expect(screens.filter((screen) => screen.land).map((screen) => screen.n)).toEqual([9, 10, 11, 12]);
  });

  it("the slab's foot is the resting water on the three layouts, and it is turned about the upright alone", () => {
    for (const layout of LAYOUTS) {
      const slab = staged('/map', layout).objects.find((object) => object.id === 'map.slab')!;
      expect(Math.abs(slab.at.position[1] - (slab.box[1] * slab.at.scale[1]) / 2), layout).toBeLessThan(1e-9);
      expect([slab.at.rotation[0], slab.at.rotation[2]], layout).toEqual([0, 0]);
    }
  });

  it('each point of the json lies on the body the page draws: a texel of the softened coast\'s outline, at the top face or the foot', () => {
    const held = (JSON.parse(readFileSync(JSON_FILE, 'utf8')) as { points: LandPoint[] }).points;
    expect(held.length).toBeGreaterThan(0);
    for (const point of held) for (const set of point.sets) {
      const layout = set.split(' ')[0] as Layout;
      expect(drawn[layout].has(point.at.join(' ')), `[${point.at.join(', ')}] (${set}) is not on the drawn body's outline`).toBe(true);
    }
  });

  it("the json's points are the land's extreme points, recomputed from the drawn body's outline", () => {
    expect(outlineTexels).toBeGreaterThan(5000);
    const held = (JSON.parse(readFileSync(JSON_FILE, 'utf8')) as { points: LandPoint[] }).points;
    expect(held).toEqual(recomputed);
    expect(landPoints()).toEqual(recomputed.map((point) => point.at));
  });

  it("the tool's box on a Map row is the box around the whole land's outline as the staged camera sees it, on the three layouts", () => {
    for (const screen of mapScreens) for (const layout of LAYOUTS) {
      const frame = staged('/map', layout);
      const slab = frame.objects.find((object) => screen.hero.test(object.id))!;
      const box = toolHeroBox(frame.camera, slab, config.sizes[layout], screen) as Sides;
      for (const side of SIDES) expect(Math.abs(box[side] - whole[layout][side]), `${screen.n} ${layout} ${side}: the tool ${box[side].toFixed(2)}, the land ${whole[layout][side].toFixed(2)}`).toBeLessThan(0.05);
    }
  });

  // Why the rows box the land: the rectangle is wider than the land on the frame, by its two near corners. (At its far side the land's
  // outline stands a little past the rectangle: the rim's eight points do not hold the 49th parallel's west end. Said to the lead, not held here.)
  it('the land is narrower on the frame than the stand-in rectangle that holds its rim', () => {
    for (const layout of LAYOUTS) {
      const frame = staged('/map', layout);
      const slab = frame.objects.find((object) => object.id === 'map.slab')!;
      const rectangle = objectBox(frame.camera, slab, config.sizes[layout]) as Sides;
      expect(whole[layout].x0, `${layout} x0`).toBeGreaterThan(rectangle.x0 + 20);
      expect(whole[layout].x1, `${layout} x1`).toBeLessThan(rectangle.x1 - 20);
    }
  });
});
