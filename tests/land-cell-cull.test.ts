// A CLOUD OFF THE FRAME IS NOT DRAWN (the lead's ruling of Dec 8, 2026, 2:31 PM MT, point 5: the storm cell outside
// iPhone's frame cost 2 draws and 9,000 triangles at frame 600): a body whose box lies wholly beyond one side of the
// camera's frame takes no draw; one that reaches into the frame, and one in a pass with no camera, is drawn as before.
// The glass is not drawn here: its dress is stood in for by one that counts.
import { PerspectiveCamera } from 'three';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/world/glass/dress', () => ({
  GLASS_PASSES: ['glass-back', 'glass', 'glass-over'],
  GLASS_OVER_PASS: 'glass-over',
  dressGlass: () => ({ draw: () => true, arrival: () => undefined, rimTimes: () => undefined, milkLight: () => undefined, inner: () => undefined, warmBuffers: () => false, dispose: () => undefined }),
}));

import type { WorldObject } from '../src/core/frame';
import { mapCloudPart, offFrame } from '../src/world/land/clouds';

const body = (part: string, x: number, z = 0): WorldObject => ({ id: `${part}.${x}`, part, unit: 'map', at: { position: [x, 0.3, z], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [0.6, 0.36, 0.3], values: {} }) as WorldObject;
// A camera 3 m back from the stage's middle, 40 degrees high and as wide as iPhone's frame is to its height.
const camera = new PerspectiveCamera(40, 1179 / 2556, 0.1, 100);
camera.position.set(0, 0.3, 3); camera.updateMatrixWorld();
const drawsOf = (kind: 'cloud' | 'cell', object: WorldObject, seen: object | null): { draws: number; triangles: number; bodies: number } => {
  const drawer = mapCloudPart(kind)({ renderer: { getRenderTarget: () => null, getDrawingBufferSize: <T>(into: T): T => into, render: () => undefined }, config: { motion: { liveBeatSeconds: 1 } }, seed: 1 } as never);
  for (const name of drawer.passes!) drawer.draw({ name, objects: [object], frame: { motionBars: 0, reducedMotion: false }, ...(seen ? { camera: seen } : {}) } as never);
  return drawer.info!() as { draws: number; triangles: number; bodies: number };
};

describe('a cloud off the frame is not drawn', () => {
  for (const kind of ['cloud', 'cell'] as const) {
    const part = kind === 'cell' ? 'storm-cells' : 'map-clouds';
    // A draw a pass for the body, and for a cell its bolt's two (the channel and the light at its foot).
    const whole = kind === 'cell' ? 4 : 2;
    it(`${part}: in the frame it takes a draw a pass; wholly beyond a side, or behind the eye, it takes none`, () => {
      // The frame is about 0.5 m to a side at the stage's middle: a body 0.6 m wide at 0 is in it, at 0.7 it reaches in.
      expect(drawsOf(kind, body(part, 0), camera).draws).toBe(whole);
      expect(drawsOf(kind, body(part, 0.7), camera).draws).toBe(whole);
      for (const far of [body(part, 3), body(part, -3), body(part, 0, 6)]) {
        const info = drawsOf(kind, far, camera);
        expect([info.draws, info.triangles]).toEqual([0, 0]);
        // The body is still the frame's: it is counted, and it is not drawn.
        expect(info.bodies).toBe(1);
      }
    });

    it(`${part}: a pass that hands no camera draws it as before`, () => {
      expect(drawsOf(kind, body(part, 3), null).draws).toBe(whole);
    });
  }

  it('what spans the frame\'s edge is on it; what lies beyond one side is off it, by the frame a little wider than it is', () => {
    const at = (x: number, y: number): number[] => [x - 0.1, y - 0.1, 0, x + 0.1, y - 0.1, 0, x - 0.1, y + 0.1, 0, x + 0.1, y + 0.1, 0];
    expect(offFrame(camera, at(0, 0.3))).toBe(false);
    expect(offFrame(camera, at(3, 0.3))).toBe(true);
    expect(offFrame(camera, at(0, 5))).toBe(true);
    // Two points off opposite sides span the frame: not off it.
    expect(offFrame(camera, [-3, 0.3, 0, 3, 0.3, 0])).toBe(false);
    // The frame's half width at the stage's middle: 3 m times the tangent of 20 degrees times 1179 / 2556. A point just
    // outside it is still on the wider frame, one well outside is off it.
    const half = 3 * Math.tan((20 * Math.PI) / 180) * (1179 / 2556);
    expect(offFrame(camera, [half * 1.02, 0.3, 0])).toBe(false);
    expect(offFrame(camera, [half * 1.2, 0.3, 0])).toBe(true);
  });
});
