// The plain snow under the Map's cloud. The stage stands the world's snow in a box under a cloud on the Map and says
// how far it is carried there (the carry's share) and the gap between the cloud and the land. The fall ran from the
// box's top to the resting water under the land, so a quarter of it stood in the gap and the rest was drawn over the
// land below: in its box it falls from the box's top to the box's foot, by the carry's share, the open fall beside it
// by what is left, so nothing of it is cut or made in one frame of the move.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { FALL_BOXED_VALUE, FALL_GAP_VALUE } from '../src/scenes/map/settings';
import { boxShare, snowBox, snowInBox } from '../src/world/weather/parts';
import { RAIN, SNOW } from '../src/world/weather/settings';
import { buildFlakes, flakeAt } from '../src/world/weather/snow';

const LOOP_S = 8, S = 0.5;
const flakes = buildFlakes(7, LOOP_S).filter((flake) => !flake.large);
const still = { across: 0, windMph: 0, driving: false };
// The stage's object on the Map at rest (read off the drawn frame): the box 0.444 by 0.1147 by 0.075 m about 0.38265, the gap its own height.
const onMap = (values: Record<string, unknown>): WorldObject =>
  ({ id: 'world.snow', part: 'snow', unit: 'm', at: { position: [0, 0.38265, 0.21], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [0.444, 0.1147, 0.075], values }) as unknown as WorldObject;

describe('the plain snow under the Map\'s cloud', () => {
  it('reads the carry\'s share as the rain does: the stage\'s word, a gap alone is the box whole, none is the open fall', () => {
    expect(RAIN.box.share).toBe(FALL_BOXED_VALUE); expect(RAIN.box.states).toBe(FALL_GAP_VALUE);
    expect(boxShare(onMap({}))).toBe(0); expect(boxShare(onMap({ boxed: 0, gapM: 0.2 }))).toBe(0);
    expect(boxShare(onMap({ gapM: 0.1147 }))).toBe(1); expect(boxShare(onMap({ boxed: 0.84375, gapM: null }))).toBe(0.84375);
    expect(boxShare(onMap({ boxed: -0.2 }))).toBe(0); expect(boxShare(onMap({ boxed: 1.4 }))).toBe(1);
  });

  it('falls in its box from the top to the foot: every flake stands in the gap, none under the land, and the loop closes', () => {
    const box = snowInBox(onMap({ boxed: 1, gapM: 0.1147 }));
    expect(box.top).toBeCloseTo(0.44, 12); expect(box.floor).toBeCloseTo(0.3253, 12);
    const STEPS = 240; let seen = 0;
    for (const flake of flakes.slice(0, 56)) {
      for (let i = 0; i < STEPS; i++) {
        const now = flakeAt(flake, i / STEPS, LOOP_S, box, still, S);
        expect(now.y).toBeGreaterThanOrEqual(box.floor! - 1e-9); expect(now.y).toBeLessThanOrEqual(box.top + 1e-9);
        if (now.grown > 0.5) seen += 1;
      }
      const a = flakeAt(flake, 0, LOOP_S, box, still, S), b = flakeAt(flake, 1, LOOP_S, box, still, S);
      expect(b.x).toBeCloseTo(a.x, 9); expect(b.y).toBeCloseTo(a.y, 9); expect(b.grown).toBeCloseTo(a.grown, 9);
      // Its own speed still: the fall's speed in the box is within a third of the open fall's (a whole number of falls a loop, both).
      const open = flakeAt(flake, 0, LOOP_S, snowBox(onMap({})), still, S);
      expect(Math.abs(a.speedMS / open.speedMS - 1)).toBeLessThan(0.34);
    }
    // Most of the small flakes are whole in the gap at any step (before: a quarter of the fall stood there).
    expect(seen / STEPS).toBeGreaterThan(56 * 0.7);
    // No foot said: the open fall to the bit.
    const open = snowBox(onMap({}));
    for (const flake of flakes.slice(0, 20)) expect(flakeAt(flake, 0.37, LOOP_S, { ...open, floor: undefined }, still, S)).toEqual(flakeAt(flake, 0.37, LOOP_S, open, still, S));
  });

  it('is drawn by the carry\'s share, the open fall by what is left, a small flake SNOW.gap.size times its size, the large left out', () => {
    expect(SNOW.gap.size).toBe(0.8); expect(SNOW.gap.layoutSize).toEqual({ desktop: 2, ipad: 1.75, iphone: 1 }); // by layout, so the fleck is seen on Desktop and iPad (row 599)
    const drawer = readFileSync('src/world/weather/parts.ts', 'utf8');
    expect(drawer).toContain('const boxed = boxShare(object), tier');
    expect(drawer).toContain('for (const inBox of boxed > 0 ? (boxed < 1 ? [false, true] : [true]) : [false])');
    expect(drawer).toContain('if (flake.large && !air.driving && inBox) continue;');
    expect(drawer).toContain('inBox && !air.driving ? gapBox : box');
    expect(drawer).toContain('(inBox ? (air.driving ? set.size : SNOW.gap.size * SNOW.gap.layoutSize[frame.format.layout] * mix(SNOW.gap.fleck.sizes, Math.min(Math.max(((now.z - gapBox.z) / gapBox.d - SNOW.gap.depth[0]) / (SNOW.gap.depth[1] - SNOW.gap.depth[0]), 0), 1))) * boxed : 1 - boxed)');
  });
});
