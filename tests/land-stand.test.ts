// HOW A HANDED CLOUD COMES TO ITS OWN STAND (src/world/land/clouds.ts, `cloudStand`; the lead's ruling of Dec 7, 2026,
// 5:13 AM MT, way A): on the frame the part changes the Map's cloud stands as the sculpture it is handed from stands,
// upright in the stage's box and as high as it; it comes to its own lean and height as a rigid turn by the share of its
// way, and at rest nothing is moved: the matrix is the one a body with no arrival is drawn with, to the bit.
// The glass is not drawn here: its dress is stood in for by one that keeps the matrix it was drawn with.
import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/world/glass/dress', () => ({
  GLASS_PASSES: ['glass-back', 'glass', 'glass-over'],
  GLASS_OVER_PASS: 'glass-over',
  dressGlass: () => ({
    draw: (pass: { seen: number[][] }, model: { elements: number[] }) => { pass.seen.push([...model.elements]); return true; },
    arrival: () => undefined, rimTimes: () => undefined, milkLight: () => undefined, inner: () => undefined, warmBuffers: () => false, dispose: () => undefined,
  }),
}));

import type { WorldObject } from '../src/core/frame';
import { form } from '../src/motion/ease';
import { cloudStand, mapCloudMesh, mapCloudPart } from '../src/world/land/clouds';
import { MAP_CLOUDS } from '../src/world/land/settings';

type Arrival = NonNullable<WorldObject['arrival']>;
const FRAMES = 12; // a beat of the look's strip
const carried = (way: 'form' | 'unform', share: number): Arrival => ({ way, share, vapour: 1, glass: 1, opacity: 1, weatherBorn: way === 'form' });
/** The stage's box on the frame the part changes on Desktop (the look's readout of Dec 7, 2026): its middle, its width and height. */
const AT = [0, 0.5844, 0.1519] as const, WIDTH_M = 0.6, HEIGHT_M = 0.3544;
const body = (arrival?: Arrival): WorldObject => ({ id: 'map.cloud.denver', part: 'map-clouds', unit: 'map', at: { position: [...AT], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [WIDTH_M, HEIGHT_M, 0.3], values: {}, ...(arrival ? { arrival } : {}) });
/** The matrix a body is drawn with in the cloud's own pass. */
const drawnWith = (kind: 'cloud' | 'cell', object: WorldObject): number[] => {
  const drawer = mapCloudPart(kind)({ renderer: {}, config: { motion: { liveBeatSeconds: 1 } }, seed: 1 } as never);
  const seen: number[][] = [];
  drawer.draw({ name: drawer.passes![0], objects: [object], seen, frame: { motionBars: 0, reducedMotion: false } } as never);
  expect(seen).toHaveLength(1);
  return seen[0]!;
};
/** Where a point of the body's own space stands by a matrix (column major). */
const placed = (m: readonly number[], x: number, y: number, z: number): [number, number, number] => [m[0]! * x + m[4]! * y + m[8]! * z + m[12]!, m[1]! * x + m[5]! * y + m[9]! * z + m[13]!, m[2]! * x + m[6]! * y + m[10]! * z + m[14]!];

describe('how a handed cloud comes to its own stand', () => {
  it('only a body the stage carries whole is handed: 0 on the frame the part changes, 1 at rest, with no step between; a forming one, a fading one and one with no arrival stand as at rest', () => {
    expect(cloudStand(undefined)).toBe(1);
    expect(cloudStand(carried('form', 0))).toBe(0);
    expect(cloudStand(carried('form', 1))).toBe(1);
    expect(cloudStand(carried('unform', 1))).toBe(0);
    expect(cloudStand(carried('unform', 0))).toBe(1);
    for (let f = 1; f <= FRAMES; f++) {
      const a = cloudStand(carried('form', (f - 1) / FRAMES)), b = cloudStand(carried('form', f / FRAMES));
      expect(b).toBeGreaterThan(a);
      expect(b - a).toBeLessThan(0.2);
      expect(cloudStand(carried('unform', 1 - f / FRAMES))).toBeCloseTo(b, 12);
    }
    // A forming body is never whole before the end of its way: it forms where it will stand.
    for (let f = 0; f < 2 * FRAMES; f++) { const by = form(f / FRAMES); expect(cloudStand({ way: 'form', share: by.share, vapour: by.vapour, glass: by.glass, opacity: 1, weatherBorn: by.weatherBorn })).toBe(1); }
    expect(cloudStand({ way: 'fade', share: 0.5, vapour: 1, glass: 1, opacity: 0.5, weatherBorn: true })).toBe(1);
    expect(cloudStand({ way: 'cloud', share: 0.1, vapour: 1, glass: 1, opacity: 1, weatherBorn: false })).toBe(1);
  });

  it('at rest nothing is moved: a handed body at the end of its way is drawn with the matrix of a body with no arrival, to the bit', () => {
    const rest = drawnWith('cloud', body());
    expect(drawnWith('cloud', body(carried('form', 1)))).toEqual(rest);
    expect(drawnWith('cloud', body(carried('unform', 0)))).toEqual(rest);
    // The cell is never handed from a sculpture: whatever it hears, it stands as at rest.
    expect(drawnWith('cell', body(carried('form', 0)))).toEqual(drawnWith('cell', body()));
  });

  it('on the frame the part changes the body stands upright in the stage\'s box, foot on its foot and top on its top; between, it turns about that foot as a rigid body', () => {
    const tallM = mapCloudMesh('cloud', WIDTH_M, HEIGHT_M, MAP_CLOUDS.detail).sizeM[1];
    const first = drawnWith('cloud', body(carried('form', 0)));
    // Upright (the sculpture's lean, `leanFromDeg`: none): its own up is the stage's.
    expect(MAP_CLOUDS.arrival.leanFromDeg).toBe(0);
    const foot = placed(first, 0, -tallM / 2, 0), top = placed(first, 0, tallM / 2, 0);
    expect(foot[0]).toBeCloseTo(AT[0], 9); expect(foot[1]).toBeCloseTo(AT[1] - HEIGHT_M / 2, 9); expect(foot[2]).toBeCloseTo(AT[2], 9);
    expect(top[0]).toBeCloseTo(AT[0], 9); expect(top[1]).toBeCloseTo(AT[1] + HEIGHT_M / 2, 9); expect(top[2]).toBeCloseTo(AT[2], 9);
    // Its width is not touched.
    expect(placed(first, WIDTH_M / 2, -tallM / 2, 0)[0] - foot[0]).toBeCloseTo(WIDTH_M / 2, 9);
    // Between: the foot stays where it is, the top goes back and down, by more each frame, to the rest's.
    const rest = drawnWith('cloud', body());
    let back = 0;
    for (let f = 1; f <= FRAMES; f++) {
      const now = drawnWith('cloud', body(carried('form', f / FRAMES)));
      const at = placed(now, 0, -tallM / 2, 0), over = placed(now, 0, tallM / 2, 0);
      expect(at[1]).toBeCloseTo(foot[1], 9); expect(at[2]).toBeCloseTo(foot[2], 9);
      expect(foot[2] - over[2]).toBeGreaterThan(back);
      back = foot[2] - over[2];
      // A rigid turn: no shear, the body's width axis keeps its length and stays level.
      expect(Math.hypot(now[0]!, now[1]!, now[2]!)).toBeCloseTo(1, 9);
      expect(now[1]).toBeCloseTo(0, 12);
    }
    expect(placed(rest, 0, tallM / 2, 0)[2]).toBeCloseTo(foot[2] - back, 9);
    expect(back).toBeCloseTo(tallM * Math.sin((MAP_CLOUDS.cloud.leanDeg * Math.PI) / 180), 9);
  });
});
