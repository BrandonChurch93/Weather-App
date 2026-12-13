// THE LIGHT THAT CLIMBS I29'S STRANDS (kit/spec/MOTION.md, the icon parts' table, `strands`: "2 climbs per loop", small "A band of light climbs the strands", reduced motion "1 climb per loop"; the
// icons' table, I29: "Light climbs the strands"). Until Dec 12, 2026 the strands of the week row's and Today's Smoke stood dead. Held here: the climb by its numbers; a band on each strand's middle
// line, lying the way the strand runs, swelling in at the foot and out at the top; the strands' dress holds a light in the climb's own colour; and on a real frame of This Week, with a dress that
// only writes down what it is told: each draw of the strands is told its three bands anew at the hour's share (the moon's `moonShare`), time makes no dress, and no other piece of the icon is told any.
import { type WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Light = { at: readonly [number, number, number]; radiusM: number; amount: number; along?: readonly [number, number, number] };
type Made = { own: readonly number[] | undefined; told: Light[][]; draws: number };
const dresses: Made[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: (_renderer: unknown, _mesh: unknown, options: { inner?: { own?: readonly number[] } }) => {
      const one: Made = { own: options?.inner?.own, told: [], draws: 0 };
      dresses.push(one);
      return { draw: () => { one.draws += 1; return true; }, inner(lights: Light[]) { one.told.push(lights.map((light) => ({ ...light }))); }, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers: () => false, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { createIconsDrawer, dressOf, iconPieces, moonShare } from '../src/world/family/index';
import { strandClimb } from '../src/world/family/motion';
import { SMOKE } from '../src/world/family/settings';
import { MOTION } from '../src/world/shared/motion';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const renderer = {} as unknown as WebGLRenderer;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
const C = SMOKE.climb, SPAN = 0.05, TURN = 2 * Math.PI;
/** This Week at rest, every icon of its row given `code`, at `loop` of the motion's loop. */
function week(code: string, loop: number, reducedMotion = false): WorldFrame {
  const address = parseAddress('/week', config);
  const frame = stageFrame({ address, format: formatOf('desktop'), motionBars: loop * MOTION.loopBars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
  return { ...frame, reducedMotion, events: [], objects: frame.objects.map((object) => (object.part !== 'small-icons' ? object : { ...object, values: { ...object.values, code } })) } as WorldFrame;
}
/** One glass pass of the row; what each dress was told in it. */
function pass(one: ReturnType<typeof createIconsDrawer>, frame: WorldFrame, sunDeg?: number): void {
  const objects = frame.objects.filter((object) => object.part === 'small-icons');
  for (const dress of dresses) { dress.told.length = 0; dress.draws = 0; }
  for (const name of GLASS_PASSES) if (name === 'glass') one.draw({ name, mirrored: false, shared: { behind: null, mirror: null, light: sunDeg === undefined ? null : { sunAltitudeDeg: sunDeg } }, frame, objects, camera: {} as never } as PartPass);
}
const strands = (scale: 'medium' | 'small' = 'medium') => iconPieces('I29', SPAN, scale, 'one').find((piece) => piece.name === 'strands')!;
/** Where strand `n`'s middle line stands at `u` of its height, m. */
const line = (n: number, u: number, waves: number = SMOKE.waves, oneLean = false): [number, number] => { const [x, y, tall, wave, lean] = SMOKE.strands[n]; return [(x + (oneLean ? 1 : lean) * wave * Math.sin(TURN * waves * u)) * SPAN, (y + tall * u) * SPAN]; };

beforeEach(() => { dresses.length = 0; });

describe('I29\'s strands: the light climbs, the numbers', () => {
  it('2 climbs a loop, 1 under reduced motion; foot to top; in at the foot and out at the top with nothing of it there; each strand a lag behind; the loop closes', () => {
    expect([C.perLoop, C.reducedPerLoop]).toEqual([2, 1]);
    expect(strandClimb(0, 0, false)).toEqual({ at: 0, size: 0 });
    expect(strandClimb(0.25, 0, false).at).toBeCloseTo(0.5, 12);
    expect(strandClimb(0.25, 0, false).size).toBeCloseTo(1, 12);
    expect(strandClimb(0.5, 0, true).at).toBeCloseTo(0.5, 12);
    // Upward: later in a climb it stands higher; a whole climb later it stands where it stood.
    for (const n of [0, 1, 2]) for (const loop of [0.03, 0.2, 0.61]) {
      const now = strandClimb(loop, n, false), next = strandClimb(loop + 0.01, n, false);
      if (next.at > now.at) expect(next.at - now.at).toBeCloseTo(0.01 * C.perLoop, 9);
      expect(strandClimb(loop + 1 / C.perLoop, n, false).at).toBeCloseTo(now.at, 9);
      expect(strandClimb(loop + 1, n, true).at).toBeCloseTo(strandClimb(loop, n, true).at, 9);
      expect(now.size).toBeGreaterThanOrEqual(0);
      expect(now.size).toBeLessThanOrEqual(1);
    }
    expect(C.lag).toBeGreaterThan(0);
    expect(strandClimb(0.3, 1, false).at).toBeCloseTo(strandClimb(0.3, 0, false).at - C.lag, 9);
    // The end of a climb is no cut: just before the top and just after the foot there is next to nothing of it.
    expect(strandClimb(0.4999, 0, false).size).toBeLessThan(0.03);
    expect(strandClimb(0.5001, 0, false).size).toBeLessThan(0.03);
  });
});

describe('I29\'s strands: the bands', () => {
  it('one band a strand on its middle line at the climb\'s height, lying the way the strand runs, the band\'s amount by the climb\'s size and the hour\'s share', () => {
    for (const scale of ['medium', 'small'] as const) {
      const piece = strands(scale), waves = scale === 'small' ? SMOKE.small.waves : SMOKE.waves, one = scale === 'small' && SMOKE.small.oneLean;
      expect(piece.climb).toBeDefined();
      expect(piece.climb!.own).toEqual(C.rgb);
      expect(piece.climb!.most).toBe(C.most);
      for (const loop of [0.07, 0.2, 0.33, 0.9]) for (const reduced of [false, true]) for (const share of [1, 12]) {
        const lights = piece.climb!.lights(loop, reduced, share), want = SMOKE.strands.map((_, n) => ({ n, ...strandClimb(loop, n, reduced) })).filter((one) => one.size > 0);
        expect(lights).toHaveLength(want.length);
        lights.forEach((light, k) => {
          const { n, at, size } = want[k], [x, y] = line(n, at, waves, one);
          expect(light.at[0]).toBeCloseTo(x, 12);
          expect(light.at[1]).toBeCloseTo(y, 12);
          expect(light.at[2]).toBe(0);
          expect(light.radiusM).toBeCloseTo(C.radius * SPAN, 12);
          expect(light.amount).toBeCloseTo(C.amount * size * share, 12);
          // The band lies along the strand: half its length, toward where the line goes next, always upward.
          const along = light.along!, [ax, ay] = line(n, at - 1e-5, waves, one), [bx, by] = line(n, at + 1e-5, waves, one), far = Math.hypot(bx - ax, by - ay);
          expect(Math.hypot(along[0], along[1])).toBeCloseTo(C.half * SPAN, 12);
          expect(along[0] / (C.half * SPAN)).toBeCloseTo((bx - ax) / far, 6);
          expect(along[1] / (C.half * SPAN)).toBeCloseTo((by - ay) / far, 6);
          expect(along[1]).toBeGreaterThan(0);
        });
      }
      // Nothing at the instant a climb begins on the first strand; the others, a lag behind, are still on their way.
      expect(piece.climb!.lights(0, false, 1)).toHaveLength(SMOKE.strands.length - 1);
    }
  });

  it('the strands\' dress holds a light in the climb\'s colour; the sun before which they stand keeps its own; no other guest of the group got a climb', () => {
    expect(dressOf(strands(), 'medium').inner).toEqual({ own: C.rgb });
    const pieces = iconPieces('I29', SPAN, 'medium', 'one');
    expect(pieces.filter((piece) => piece.climb).map((piece) => piece.name)).toEqual(['strands']);
    for (const code of ['I28', 'I24', 'I27'] as const) expect(iconPieces(code, SPAN, 'medium', 'one').some((piece) => piece.climb), code).toBe(false);
    // RESTATED Dec 12, 2026 (the line read: I21 and I30 hold no running light): their ribbons now hold the light that runs along them (RIBBON_RUN; tests/family-ribbon-run.test.ts), in light()'s colour, none of their own.
    for (const code of ['I21', 'I30'] as const) expect(iconPieces(code, SPAN, 'medium', 'one').filter((piece) => piece.climb).map((piece) => [piece.name, piece.climb!.own]), code).toEqual([['wind', undefined]]);
  });
});

describe('I29\'s strands: the draw', () => {
  it('on This Week each draw of the strands is told its bands anew, at the hour\'s share; under reduced motion one climb a loop; time makes no dress', () => {
    const one = createIconsDrawer({ renderer, config } as unknown as Parameters<typeof createIconsDrawer>[0]);
    pass(one, week('I29', 0.2), 30);
    const made = dresses.length, lit = dresses.filter((dress) => dress.own && dress.own.length === 3 && dress.own.every((value, i) => value === C.rgb[i]));
    expect(lit.length).toBeGreaterThan(0);
    for (const [loop, reduced, deg] of [[0.2, false, 30], [0.45, false, 30], [0.45, true, 30], [0.7, false, -40], [0.7, true, undefined]] as const) {
      pass(one, week('I29', loop, reduced), deg);
      const share = moonShare(deg, C.most);
      let told = 0;
      for (const dress of lit) {
        expect(dress.told).toHaveLength(dress.draws);
        for (const lights of dress.told) {
          told += 1;
          const want = SMOKE.strands.map((_, n) => strandClimb(loop, n, reduced)).filter((now) => now.size > 0);
          expect(lights).toHaveLength(want.length);
          lights.forEach((light, k) => {
            // The amount over the radius names no span: both are the span's shares.
            expect(light.amount).toBeCloseTo(C.amount * want[k].size * share, 9);
            expect(Math.hypot(light.along![0], light.along![1]) / light.radiusM).toBeCloseTo(C.half / C.radius, 9);
          });
        }
      }
      expect(told).toBeGreaterThan(0);
    }
    expect(moonShare(30, C.most)).toBeGreaterThan(moonShare(-40, C.most));
    expect(dresses.length).toBe(made);
  });
});
