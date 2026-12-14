// SUNNY'S CORE BREATHES (kit/spec/MOTION.md 3.1, Ambient: "the core's glow breathes ±4%, 1 cycle per loop"; the lead's ruling of Dec 8, 2026, 3:59 PM MT, item (b), on the tools' measure of 0.07%
// on the ball's level over the loop). The breath is the level told to the sun's fire for each draw (the glass's `fireLight`), so no dress is made by it. Held here: over the loop the level told to
// Sunny's sun goes 4% over and 4% under the hour's own, once, its mean is the hour's own and the loop's end meets its start; no other kind's sun and no sun of the week row breathes; none under
// reduced motion. And the 14 rays (fault 260): the icon's sun has 14 and turns one spacing of 14 a loop, a kind's sun keeps its picture's 12 and turns one spacing of 12.
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// A dress that writes down each level of the fire it was told.
const made: { told: number[] }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: () => {
      const one = { told: [] as number[] };
      made.push(one);
      return { draw: () => true, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight(share: number) { one.told.push(share); }, warmBuffers: () => false, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { sunMesh, sunRaysMesh } from '../src/world/family/geometry';
import { createIconsDrawer, createKindSunDrawer, fireShare, kindSunDress } from '../src/world/family/index';
import { raysTurn } from '../src/world/family/motion';
import { KIND_SUNS, SUN } from '../src/world/family/settings';
import { MOTION } from '../src/world/shared/motion';
import { withRowCodes } from './family-row';

const config = loadConfig();
const renderer = {} as unknown as WebGLRenderer;
const STEPS = 48, SUN_DEG = 30;
type Drawer = { draw(pass: PartPass): void };

function staged(route: string, loop: number, reducedMotion = false) {
  const address = parseAddress(route, config);
  const format = { layout: 'desktop', width: config.sizes.desktop.width, height: config.sizes.desktop.height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null };
  // Restated Dec 11, 2026: the row's seven codes are given by the test (tests/family-row.ts); the family no longer fills them in for a frame with no values.
  return { ...withRowCodes(stageFrame({ address, format: format as never, motionBars: MOTION.loopBars * loop, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config })), reducedMotion };
}
/** The levels told to the fire in the glass pass of one frame of a part, each as a share of the hour's own. */
function told(one: Drawer, frame: ReturnType<typeof staged>, part: string): number[] {
  const objects = frame.objects.filter((object) => object.part === part);
  expect(objects.length, part).toBeGreaterThan(0);
  for (const dress of made) dress.told.length = 0;
  one.draw({ name: 'glass', mirrored: false, shared: { behind: null, mirror: null, light: { sunAltitudeDeg: SUN_DEG } }, frame, objects, camera: {} as never } as unknown as PartPass);
  return made.flatMap((dress) => dress.told).map((level) => level / fireShare(SUN_DEG));
}
/** A kind's sun's level at each step of the loop, and at the loop's end. */
function overLoop(kind: keyof typeof KIND_SUNS, reducedMotion = false): number[] {
  const one = createKindSunDrawer(kind, true)({ renderer } as never) as unknown as Drawer, part = KIND_SUNS[kind].rows[0], levels: number[] = [];
  for (let step = 0; step <= STEPS; step++) { const now = told(one, staged(`/?kind=${kind}`, step / STEPS, reducedMotion), part); expect(now.length).toBe(1); levels.push(now[0]); }
  return levels;
}

describe('family-core-breath: Sunny\'s core breathes 4% either way, one cycle a loop', () => {
  beforeEach(() => { made.length = 0; expect(GLASS_PASSES).toContain('glass'); });

  it('the level told to Sunny\'s fire goes to 1.04 and to 0.96 of the hour\'s own, once a loop; its mean is the hour\'s own and the loop\'s end meets its start', () => {
    const levels = overLoop('sunny'), loop = levels.slice(0, STEPS);
    expect(Math.max(...loop)).toBeCloseTo(1.04, 6); expect(Math.min(...loop)).toBeCloseTo(0.96, 6);
    expect(loop.reduce((a, b) => a + b, 0) / STEPS).toBeCloseTo(1, 9);
    expect(levels[STEPS]).toBeCloseTo(levels[0], 9);
    // One cycle: the level crosses the hour's own upward once.
    let up = 0;
    for (let step = 0; step < STEPS; step++) if (levels[step] <= 1 + 1e-12 && levels[step + 1] > 1 + 1e-12) up += 1;
    expect(up).toBe(1);
    // No step is a jump: a sine's greatest step at 48 a loop is under 0.6% of the level.
    for (let step = 0; step < STEPS; step++) expect(Math.abs(levels[step + 1] - levels[step])).toBeLessThan(0.006);
    expect(SUN.breath).toBe(0.04);
  });

  it('under reduced motion Sunny\'s fire stands at the hour\'s own level', () => {
    expect(new Set(overLoop('sunny', true).map((level) => level.toFixed(9)))).toEqual(new Set(['1.000000000']));
  });

  // Restated Dec 12, 2026: Hot's glare breathes 6% now (MOTION 3.17; tests/family-hot-breath.test.ts), so Hot left this line; it held ['hot', 'smoke', 'haze'] and the name 'no other kind's sun breathes'.
  it('smoke\'s sun and haze\'s do not breathe', () => {
    for (const kind of ['smoke', 'haze'] as const) { made.length = 0; expect(new Set(overLoop(kind).map((level) => level.toFixed(9))), kind).toEqual(new Set(['1.000000000'])); }
  });

  it('the week row\'s suns do not breathe', () => {
    const one = createIconsDrawer({ renderer } as unknown as Parameters<typeof createIconsDrawer>[0]) as unknown as Drawer;
    for (const loop of [0, 0.25, 0.5, 0.75]) { const now = told(one, staged('/', loop), 'small-icons'); expect(now.length).toBeGreaterThan(0); expect(new Set(now.map((level) => level.toFixed(9)))).toEqual(new Set(['1.000000000'])); }
  });

  it('the icon\'s sun has 12 rays as a kind\'s and turns one spacing of 12 a loop (the lead\'s rulings of Dec 8, 2026, 10:27, 10:58 and 11:48 PM MT: RAYS TWELVE, one count for every sun of the family; 14 before, fault 260)', () => {
    // The count's ruler: lab/family/rays.py, T 12, FRI's sun on approved Desktop, iPad and iPhone 01 Now: 12 tops on each.
    expect(SUN.rays).toBe(12); expect(SUN.reach.length).toBe(12); expect('bend' in SUN).toBe(false); // the bends left with the lead's ruling D1188 (Dec 13, 2026): the rays are built alike
    expect(raysTurn(1)).toBeCloseTo((2 * Math.PI) / 12, 12);
    expect(SUN.kindRays).toBe(12); expect(raysTurn(1, SUN.kindRays)).toBeCloseTo((2 * Math.PI) / 12, 12);
    // The icon's 12 rays are cut as a kind's at medium size (1,680 triangles: four rings a side); every kind's sun is cut with 12 and its four rings.
    const icon = sunRaysMesh(1, 'medium'), twelve = sunRaysMesh(1, 'medium', 1, { rays: 12 });
    expect(icon.indices.length / 3).toBe(1680); expect(twelve.indices.length / 3).toBe(1680);
    for (const kind of Object.keys(KIND_SUNS) as (keyof typeof KIND_SUNS)[]) { const K = KIND_SUNS[kind]; expect(kindSunDress(kind, 0.5).piece.mesh.indices.length, kind).toBe(sunMesh(0.5, 'medium', K.fine, { rays: 12, ...K.shape }).indices.length); }
    // At small size the twelve rays with their one ring at the belly are no heavier than the twelve were before fault 260 (384 triangles of rays then).
    expect(sunRaysMesh(1, 'small').indices.length / 3).toBeLessThanOrEqual(384);
  });
});
