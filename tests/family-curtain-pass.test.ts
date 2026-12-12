// THE FOLD OF LIGHT THAT TRAVELS ALONG I36'S CURTAIN (kit/spec/MOTION.md, the icon parts' table, `curtain`: "Folds of light travel along the rigid glass curtain, one fold pass per loop", small "A band
// of light slides along the curtain", reduced motion "Kept"; the icons' table, I36: "Light slides along the curtain"). Until Dec 12, 2026 the curtain of Northern lights stood dead. Held here: the pass
// by its numbers; one upright band inside the folds, travelling left to right from just before the first fold to just past the last, swelling in at one end and out at the other; each tint's draw
// holds the band in a colour of its own; the same under reduced motion; and on a real frame of This Week, with a dress that only writes down what it is told: each draw of the curtain is told its
// band anew at the hour's share (the moon's `moonShare`), and time makes no dress.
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
import { curtainPass } from '../src/world/family/motion';
import { CURTAIN } from '../src/world/family/settings';
import { MOTION } from '../src/world/shared/motion';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const renderer = {} as unknown as WebGLRenderer;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
const P = CURTAIN.pass, F = CURTAIN.folds, SPAN = 0.05;
const LEFT = F[0][0] - F[0][1] - P.past, RIGHT = F[F.length - 1][0] + F[F.length - 1][1] + P.past;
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
const curtain = (scale: 'medium' | 'small' = 'medium') => iconPieces('I36', SPAN, scale, 'one');
const same = (a: readonly number[] | undefined, b: readonly number[]) => !!a && a.length === b.length && a.every((value, i) => value === b[i]);

beforeEach(() => { dresses.length = 0; });

describe('I36\'s curtain: the fold of light, the numbers', () => {
  it('one pass a loop; left to right; in at the left and out at the right with nothing of it there; the loop closes', () => {
    expect(P.perLoop).toBe(1);
    expect(Number.isInteger(P.perLoop)).toBe(true);
    expect(curtainPass(0)).toEqual({ at: 0, size: 0 });
    expect(curtainPass(0.5).at).toBeCloseTo(0.5, 12);
    expect(curtainPass(0.5).size).toBeCloseTo(1, 12);
    for (const loop of [0.03, 0.2, 0.61, 0.9]) {
      const now = curtainPass(loop), next = curtainPass(loop + 0.01);
      expect(next.at - now.at).toBeCloseTo(0.01 * P.perLoop, 9);
      expect(curtainPass(loop + 1).at).toBeCloseTo(now.at, 9);
      expect(curtainPass(loop + 1).size).toBeCloseTo(now.size, 9);
      expect(now.size).toBeGreaterThan(0);
      expect(now.size).toBeLessThanOrEqual(1);
    }
    // The end of a pass is no cut: just before the right end and just after the left there is next to nothing of it.
    expect(curtainPass(0.9999).size).toBeLessThan(0.03);
    expect(curtainPass(0.0001).size).toBeLessThan(0.03);
  });

  it('the band stays the folds\' colours: less than a quarter of its amount at most, narrower than a fold and its neighbour, a colour for each tint', () => {
    expect(P.amount).toBeLessThan(0.25);
    expect(P.radius).toBeLessThan(F[1][1] + F[2][1]);
    expect(P.rgb).toHaveLength(CURTAIN.takes.length);
    // Each tint's light leans the way its glass lets through: the least taken channel of the glass is the most of the light.
    CURTAIN.takes.forEach((takes: readonly number[], n) => { const least = takes.indexOf(Math.min(...takes)); expect(P.rgb[n][least], `tint ${n}`).toBe(Math.max(...P.rgb[n])); });
  });
});

describe('I36\'s curtain: the band', () => {
  it('one upright band on both tints at the pass\'s place, halfway up the folds, the amount by the pass\'s size and the hour\'s share; the same under reduced motion', () => {
    for (const scale of ['medium', 'small'] as const) {
      const pieces = curtain(scale);
      expect(pieces.map((piece) => piece.name)).toEqual(CURTAIN.takes.map((_, n) => `curtain${n}`));
      pieces.forEach((piece, n) => {
        expect(piece.climb, piece.name).toBeDefined();
        expect(piece.climb!.own).toEqual(P.rgb[n]);
        expect(piece.climb!.most).toBe(P.most);
        expect(piece.climb!.lights(0, false, 1)).toEqual([]);
        for (const loop of [0.07, 0.2, 0.5, 0.9]) for (const share of [1, 12]) {
          const lights = piece.climb!.lights(loop, false, share), now = curtainPass(loop);
          expect(lights).toHaveLength(1);
          const [light] = lights;
          expect(light.at[0]).toBeCloseTo((LEFT + (RIGHT - LEFT) * now.at) * SPAN, 12);
          expect(light.at[1]).toBeCloseTo(((CURTAIN.foot + CURTAIN.top) / 2) * SPAN, 12);
          expect(light.at[2]).toBe(0);
          expect(light.radiusM).toBeCloseTo(P.radius * SPAN, 12);
          expect(light.amount).toBeCloseTo(P.amount * now.size * share, 12);
          expect(light.along).toEqual([0, P.half * SPAN, 0]);
          // Kept under reduced motion (the kit's word): the same band at the same place.
          expect(piece.climb!.lights(loop, true, share)).toEqual(lights);
        }
      });
      // It begins before the first fold and ends past the last; the band never reaches above the folds' top or below their foot.
      expect(LEFT).toBeLessThan(F[0][0] - F[0][1]);
      expect(RIGHT).toBeGreaterThan(F[F.length - 1][0] + F[F.length - 1][1]);
      expect(P.half).toBeLessThanOrEqual((CURTAIN.top - CURTAIN.foot) / 2);
    }
  });

  it('each tint\'s dress holds a light in its own colour', () => {
    curtain().forEach((piece, n) => expect(dressOf(piece, 'medium').inner).toEqual({ own: P.rgb[n] }));
  });
});

describe('I36\'s curtain: the draw', () => {
  it('on This Week each draw of the curtain is told its band anew, at the hour\'s share; under reduced motion the same; time makes no dress', () => {
    const one = createIconsDrawer({ renderer, config } as unknown as Parameters<typeof createIconsDrawer>[0]);
    pass(one, week('I36', 0.2), -40);
    const made = dresses.length, lit = dresses.filter((dress) => P.rgb.some((rgb) => same(dress.own, rgb)));
    expect(lit.length).toBeGreaterThanOrEqual(P.rgb.length);
    for (const [loop, reduced, deg] of [[0.2, false, -40], [0.45, false, -40], [0.45, true, -40], [0.7, false, 30], [0.7, true, undefined]] as const) {
      pass(one, week('I36', loop, reduced), deg);
      const share = moonShare(deg, P.most), now = curtainPass(loop);
      let told = 0;
      for (const dress of lit) {
        expect(dress.told).toHaveLength(dress.draws);
        for (const lights of dress.told) {
          told += 1;
          expect(lights).toHaveLength(1);
          // The amount and the radius over the band's half height name no span: all are the span's shares.
          expect(lights[0].amount).toBeCloseTo(P.amount * now.size * share, 9);
          expect(lights[0].radiusM / lights[0].along![1]).toBeCloseTo(P.radius / P.half, 9);
        }
      }
      expect(told).toBeGreaterThan(0);
      expect(dresses.length).toBe(made);
    }
    // At the instant a pass begins no band is told.
    pass(one, week('I36', 0), -40);
    for (const dress of lit) for (const lights of dress.told) expect(lights).toEqual([]);
  });
});
