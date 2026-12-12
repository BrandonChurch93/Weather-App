// The row of the camera in a move between a view with a horizon and the Map, which has none (the lead's order of 2:25 PM MT,
// Dec 11, 2026: every move in the stage's lane that still cuts in one frame). The row changed hands at the half of the move,
// so the whole picture stepped by the rows between Now's horizon and the frame's middle in one frame (frames 67 and 68 of the
// move Now to Map on Desktop, read). The Map's scene now names the row its axis meets the frame at and the fold glides to it.
// What is proved here is the folded camera; what a page draws is the strip's to show.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { Layout } from '../src/core/config';
import { cameraBetween } from '../src/motion/stageMove';
import { stageFrame } from '../src/scenes/index';
import { cameraOf } from '../src/world/index';
import { config } from './camera-shared';

const SIZES: Record<Layout, [number, number]> = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] };
/** The frames of the screen-to-screen move (4 beats of 30 frames). */
const FRAMES = 120;
/** The most the row may go in one frame, as a share of the whole way: twice an even step. */
const STEP_MOST = 2 / FRAMES;

const staged = (path: string, layout: Layout) => {
  const [width, height] = SIZES[layout];
  return stageFrame({
    address: parseAddress(path, config),
    format: { layout, width, height, pixelRatio: 2, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
    values: null,
    config,
  } as never);
};

describe('the row of the camera between Now and the Map', () => {
  for (const layout of ['desktop', 'ipad', 'iphone'] as Layout[]) {
    it(`glides on ${layout}, and the ends keep their own word`, () => {
      const now = staged('/', layout), map = staged('/map', layout), mid = SIZES[layout][1] / 2;
      expect(map.camera.horizonY).toBeNull();
      expect(map.camera.midRowY).toBe(mid);
      const nowRow = now.camera.horizonY as number;
      for (const [from, to] of [[now.camera, map.camera], [map.camera, now.camera]] as const) {
        expect(cameraBetween(from, to, 0).horizonY).toBe(from.horizonY);
        expect(cameraBetween(from, to, 1).horizonY).toBe(to.horizonY);
        let last = from.horizonY ?? mid;
        for (let n = 1; n < FRAMES; n++) {
          const row = cameraBetween(from, to, n / FRAMES).horizonY;
          expect(row, `frame ${n}`).not.toBeNull();
          expect(Math.abs((row as number) - last), `frame ${n}`).toBeLessThanOrEqual(Math.abs(nowRow - mid) * STEP_MOST + 1e-9);
          last = row as number;
        }
        expect(Math.abs((to.horizonY ?? mid) - last)).toBeLessThanOrEqual(Math.abs(nowRow - mid) * STEP_MOST + 1e-9);
      }
    });
  }

  it('the Map alone draws as it did: the axis at the frame\'s middle row', () => {
    const map = staged('/map', 'desktop');
    const without = { ...map, camera: { ...map.camera, midRowY: undefined } };
    expect(cameraOf(map as never).projectionMatrix.elements).toEqual(cameraOf(without as never).projectionMatrix.elements);
  });

  it('between two views of the Map the row stays none and the middle row is kept', () => {
    const a = staged('/map', 'desktop').camera, b = staged('/map?kind=hurricane', 'desktop').camera;
    const between = cameraBetween(a, b, 0.4);
    expect(between.horizonY).toBeNull();
    expect(between.midRowY).toBe(a.midRowY);
  });

  it('an end that names no row hands it over at the half, as before', () => {
    const now = staged('/', 'desktop').camera, map = { ...staged('/map', 'desktop').camera, midRowY: undefined };
    expect(cameraBetween(now, map, 0.49).horizonY).toBe(now.horizonY);
    expect(cameraBetween(now, map, 0.51).horizonY).toBeNull();
  });
});
