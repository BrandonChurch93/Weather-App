// THE POINT OF LIGHT ON I32'S FLAKE (kit/spec/MOTION.md, the icons' table, I32 Cold: "A point of light runs out along one arm at a time"). Until Dec 12, 2026 the large flake of Cold only turned. Held
// here: the run by its numbers (each arm once a loop, one after the next; every other arm under reduced motion; in near the hub and out at the tip with nothing of it there; the loop closes); the one
// round light on the arm's own line in the flake's own space, so it turns with the crystal; its colour light()'s, none of its own; the medium scale's alone; and on a real frame of This Week, with a
// dress that only writes down what it is told: each draw of the flake is told its point anew, and time makes no dress.
import { type WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Light = { at: readonly [number, number, number]; radiusM: number; amount: number; along?: readonly [number, number, number] };
type Made = { inner: { own?: readonly number[] } | undefined; told: Light[][]; draws: number };
const dresses: Made[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: (_renderer: unknown, _mesh: unknown, options: { inner?: { own?: readonly number[] } }) => {
      const one: Made = { inner: options?.inner, told: [], draws: 0 };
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
import { createIconsDrawer, dressOf, iconPieces } from '../src/world/family/index';
import { armPoint } from '../src/world/family/motion';
import { COLD, FLAKE } from '../src/world/family/settings';
import { MOTION } from '../src/world/shared/motion';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const renderer = {} as unknown as WebGLRenderer;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
const P = COLD.point, SPAN = 0.05, TURN = 2 * Math.PI;
/** This Week at rest, every icon of its row given `code`, at `loop` of the motion's loop. */
function week(code: string, loop: number, reducedMotion = false): WorldFrame {
  const address = parseAddress('/week', config);
  const frame = stageFrame({ address, format: formatOf('desktop'), motionBars: loop * MOTION.loopBars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
  return { ...frame, reducedMotion, events: [], objects: frame.objects.map((object) => (object.part !== 'small-icons' ? object : { ...object, values: { ...object.values, code } })) } as WorldFrame;
}
/** One glass pass of the row; what each dress was told in it. */
function pass(one: ReturnType<typeof createIconsDrawer>, frame: WorldFrame): void {
  const objects = frame.objects.filter((object) => object.part === 'small-icons');
  for (const dress of dresses) { dress.told.length = 0; dress.draws = 0; }
  for (const name of GLASS_PASSES) if (name === 'glass') one.draw({ name, mirrored: false, shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
}
const flake = (scale: 'medium' | 'small' = 'medium') => iconPieces('I32', SPAN, scale, 'one').find((piece) => piece.name === 'flakes')!;

beforeEach(() => { dresses.length = 0; });

describe('I32\'s flake: the point of light, the numbers', () => {
  it('each arm once a loop, one after the next; hub to tip; in near the hub and out at the tip with nothing of it there; the loop closes', () => {
    expect(P.perLoop).toBe(FLAKE.arms);
    expect(armPoint(0, false)).toEqual({ arm: 0, at: P.from, size: 0 });
    const run = 1 / P.perLoop;
    for (let arm = 0; arm < FLAKE.arms; arm++) {
      const mid = armPoint((arm + 0.5) * run, false);
      expect(mid.arm).toBe(arm);
      expect(mid.at).toBeCloseTo((P.from + P.to) / 2, 9);
      expect(mid.size).toBeCloseTo(1, 9);
      // Outward: later in a run it stands further from the hub.
      expect(armPoint((arm + 0.7) * run, false).at).toBeGreaterThan(armPoint((arm + 0.3) * run, false).at);
      // A run's end is no cut: next to nothing of it just before the tip and just after the hub.
      expect(armPoint((arm + 0.9995) * run, false).size).toBeLessThan(0.05);
      expect(armPoint((arm + 0.0005) * run, false).size).toBeLessThan(0.05);
    }
    for (const loop of [0.03, 0.31, 0.77]) for (const reduced of [false, true]) {
      const now = armPoint(loop, reduced), again = armPoint(loop + 1, reduced);
      expect(again.arm).toBe(now.arm);
      expect(again.at).toBeCloseTo(now.at, 9);
      expect(again.size).toBeCloseTo(now.size, 9);
      expect(now.at).toBeGreaterThanOrEqual(P.from);
      expect(now.at).toBeLessThanOrEqual(P.to);
    }
    // The run stays inside the arm: off the hub, short of the tip.
    expect(P.from).toBeGreaterThan(0);
    expect(P.to).toBeLessThan(1);
  });

  it('under reduced motion half the runs, every other arm, a whole number a loop', () => {
    expect(P.reducedPerLoop).toBe(P.perLoop / 2);
    expect(Number.isInteger(FLAKE.arms / P.reducedPerLoop)).toBe(true);
    expect([0.1, 0.45, 0.8].map((loop) => armPoint(loop, true).arm)).toEqual([0, 2, 4]);
    expect(armPoint(1 / 6, true).size).toBeCloseTo(1, 9);
  });
});

describe('I32\'s flake: the light', () => {
  it('one round light on the arm\'s own line in the flake\'s own space, in light()\'s colour; none at the small scale; no other piece of the icon holds one', () => {
    const piece = flake();
    expect(piece.climb).toBeDefined();
    expect(piece.climb!.own).toBeUndefined();
    expect(piece.climb!.most).toBe(1);
    expect(dressOf(piece, 'medium').inner).toEqual({});
    expect(piece.climb!.lights(0, false, 1, 0)).toEqual([]);
    for (const loop of [0.05, 0.2, 0.43, 0.6, 0.71, 0.95]) for (const reduced of [false, true]) {
      const lights = piece.climb!.lights(loop, reduced, 1, 0), now = armPoint(loop, reduced);
      expect(lights).toHaveLength(1);
      const [light] = lights, far = (SPAN * COLD.flakeShare * now.at) / 2, t = Math.PI / 2 + (TURN * now.arm) / FLAKE.arms;
      expect(light.at[0]).toBeCloseTo(Math.cos(t) * far, 12);
      expect(light.at[1]).toBeCloseTo(Math.sin(t) * far, 12);
      expect(light.at[2]).toBe(0);
      expect(light.radiusM).toBeCloseTo(P.radius * SPAN, 12);
      expect(light.amount).toBeCloseTo(P.amount * now.size, 12);
      // A point, not a band; and inside the flake.
      expect(light.along).toBeUndefined();
      expect(Math.hypot(light.at[0], light.at[1])).toBeLessThan((SPAN * COLD.flakeShare) / 2);
    }
    // The hour's share is not the point's: its colour is light()'s, dark where light() is dark.
    expect(piece.climb!.lights(0.2, false, 12, 0)).toEqual(piece.climb!.lights(0.2, false, 1, 0));
    expect(flake('small').climb).toBeUndefined();
    expect(dressOf(flake('small'), 'small').inner).toBeUndefined();
    expect(iconPieces('I32', SPAN, 'medium', 'one').filter((one) => one.climb).map((one) => one.name)).toEqual(['flakes']);
    // I20's and I21's flakes are the same make and hold no point.
    for (const code of ['I20', 'I19'] as const) expect(iconPieces(code, SPAN, 'medium', 'one').some((one) => one.place === 'flakes' && one.climb), code).toBe(false);
  });
});

describe('I32\'s flake: the draw', () => {
  it('on This Week each draw of the flake is told its point anew; under reduced motion every other arm; time makes no dress', () => {
    const one = createIconsDrawer({ renderer, config } as unknown as Parameters<typeof createIconsDrawer>[0]);
    pass(one, week('I32', 0.2));
    const made = dresses.length;
    for (const [loop, reduced] of [[0.2, false], [0.45, false], [0.45, true], [0.7, true]] as const) {
      pass(one, week('I32', loop, reduced));
      const now = armPoint(loop, reduced), told = dresses.flatMap((dress) => dress.told);
      expect(told.length).toBeGreaterThan(0);
      for (const dress of dresses) expect(dress.told).toHaveLength(dress.inner ? dress.draws : 0);
      for (const lights of told) {
        expect(lights).toHaveLength(1);
        expect(lights[0].amount).toBeCloseTo(P.amount * now.size, 9);
        expect(Math.atan2(lights[0].at[1], lights[0].at[0])).toBeCloseTo(Math.atan2(Math.sin(Math.PI / 2 + (TURN * now.arm) / FLAKE.arms), Math.cos(Math.PI / 2 + (TURN * now.arm) / FLAKE.arms)), 6);
      }
      expect(dresses.length).toBe(made);
    }
  });
});
