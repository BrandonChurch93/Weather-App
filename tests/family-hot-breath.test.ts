// HOT'S GLARE BREATHES (kit/spec/MOTION.md 3.17, Supporting: "the glare breathes ±6%"). Until Dec 12, 2026 it stood still. As Sunny's core (tests/family-core-breath.test.ts) it is the level told to the
// sun's fire for each draw (the glass's `fireLight`), so no dress is made by it. Held here: over the loop the level told to Hot's sun goes 6% over and 6% under the hour's own, once, its mean is the hour's
// own and the loop's end meets its start; none under reduced motion; Sunny keeps its 4%, smoke and haze stand; a flare rides on the breath.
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
import { createKindSunDrawer, fireShare } from '../src/world/family/index';
import { coreBreath } from '../src/world/family/motion';
import { KIND_BREATH, KIND_FLARE, KIND_SUNS, SUN } from '../src/world/family/settings';
import { MOTION } from '../src/world/shared/motion';
import { withRowCodes } from './family-row';

const config = loadConfig();
const renderer = {} as unknown as WebGLRenderer;
const STEPS = 48, SUN_DEG = 30;
type Drawer = { draw(pass: PartPass): void };
type Event = { name: string; share: number; strength: number };

function staged(kind: string, loop: number, reducedMotion = false, events: Event[] = []) {
  const address = parseAddress(`/?kind=${kind}`, config);
  const format = { layout: 'desktop', width: config.sizes.desktop.width, height: config.sizes.desktop.height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null };
  return { ...withRowCodes(stageFrame({ address, format: format as never, motionBars: MOTION.loopBars * loop, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config })), reducedMotion, events };
}
/** The level told to a kind's sun's fire in the glass pass of one frame, as a share of the hour's own. */
function told(one: Drawer, kind: keyof typeof KIND_SUNS, frame: ReturnType<typeof staged>): number {
  const objects = frame.objects.filter((object) => object.part === KIND_SUNS[kind].rows[0]);
  expect(objects.length, kind).toBeGreaterThan(0);
  for (const dress of made) dress.told.length = 0;
  one.draw({ name: 'glass', mirrored: false, shared: { behind: null, mirror: null, light: { sunAltitudeDeg: SUN_DEG } }, frame, objects, camera: {} as never } as unknown as PartPass);
  const levels = made.flatMap((dress) => dress.told);
  expect(levels.length, kind).toBe(1);
  return levels[0] / fireShare(SUN_DEG);
}
function overLoop(kind: keyof typeof KIND_SUNS, reducedMotion = false): number[] {
  const one = createKindSunDrawer(kind, true)({ renderer } as never) as unknown as Drawer, levels: number[] = [];
  for (let step = 0; step <= STEPS; step++) levels.push(told(one, kind, staged(kind, step / STEPS, reducedMotion)));
  return levels;
}

describe('family-hot-breath: Hot\'s glare breathes 6% either way, one cycle a loop', () => {
  beforeEach(() => { made.length = 0; });

  it('the kit\'s numbers: Hot 6%, Sunny 4%; no other kind is named', () => {
    expect(KIND_BREATH.hot).toBe(0.06); expect(KIND_BREATH.sunny).toBe(SUN.breath); expect(SUN.breath).toBe(0.04);
    expect(Object.keys(KIND_BREATH).sort()).toEqual(['hot', 'sunny']);
    expect(coreBreath(0.25, 0.06)).toBeCloseTo(1.06, 12); expect(coreBreath(0.75, 0.06)).toBeCloseTo(0.94, 12); expect(coreBreath(0.25)).toBeCloseTo(1.04, 12);
  });

  it('the level told to Hot\'s fire goes to 1.06 and to 0.94 of the hour\'s own, once a loop; its mean is the hour\'s own and the loop\'s end meets its start', () => {
    const levels = overLoop('hot'), loop = levels.slice(0, STEPS);
    expect(Math.max(...loop)).toBeCloseTo(1.06, 6); expect(Math.min(...loop)).toBeCloseTo(0.94, 6);
    expect(loop.reduce((a, b) => a + b, 0) / STEPS).toBeCloseTo(1, 9);
    expect(levels[STEPS]).toBeCloseTo(levels[0], 9);
    let up = 0;
    for (let step = 0; step < STEPS; step++) if (levels[step] <= 1 + 1e-12 && levels[step + 1] > 1 + 1e-12) up += 1;
    expect(up).toBe(1);
    // No step is a jump: a sine's greatest step at 48 a loop is under 0.8% of the level.
    for (let step = 0; step < STEPS; step++) expect(Math.abs(levels[step + 1] - levels[step])).toBeLessThan(0.008);
  });

  it('under reduced motion Hot\'s fire stands at the hour\'s own level', () => {
    expect(new Set(overLoop('hot', true).map((level) => level.toFixed(9)))).toEqual(new Set(['1.000000000']));
  });

  it('smoke and haze do not breathe; Sunny keeps its 4%', () => {
    for (const kind of ['smoke', 'haze'] as const) { made.length = 0; expect(new Set(overLoop(kind).map((level) => level.toFixed(9))), kind).toEqual(new Set(['1.000000000'])); }
    made.length = 0;
    const sunny = overLoop('sunny').slice(0, STEPS);
    expect(Math.max(...sunny)).toBeCloseTo(1.04, 6); expect(Math.min(...sunny)).toBeCloseTo(0.96, 6);
  });

  it('a flare rides on the breath: at the breath\'s height and the flare\'s the level is the two times each other', () => {
    const one = createKindSunDrawer('hot', true)({ renderer } as never) as unknown as Drawer;
    expect(told(one, 'hot', staged('hot', 0.25, false, [{ name: 'flare', share: 0.5, strength: 1 }]))).toBeCloseTo(1.06 * (1 + KIND_FLARE.kinds.hot.more), 9);
  });
});
