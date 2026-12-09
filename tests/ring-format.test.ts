// O13 (D152, D153): where the frame names the interface's ring (`format.ring`, CSS px of the frame), the stage lays its
// world so the hour ring is that circle. With no word of it, or the config's own circle, not one staged number moves.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat, WorldFrame, WorldRing } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { cameraConfig } from '../src/scenes/camera';
import type { Layout } from '../src/scenes/contract';
import { ringPointAt } from '../src/scenes/ring';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const WORLD_MS = Date.parse(config.showcase.moment);
const HOUR = /^now\.ring\.hour\.\d+$/;
/** The window the lead measured (D152): iPhone at 375 by 667, and the type's ring on it. */
const SMALL = { width: 375, height: 667 };
const TYPES_RING: WorldRing = { x: 186.0, y: 364.5, radiusPx: 96.5 };
/** Px: a staged hour stands this near the named circle. */
const ON_CIRCLE_PX = 0.001;

const formatOf = (layout: Layout, size: { width: number; height: number }, ring?: WorldRing | null): WorldFormat => ({
  layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null, ...(ring === undefined ? {} : { ring }),
});
const frameOf = (format: WorldFormat): WorldFrame =>
  stageFrame({ address: parseAddress('/', config), format, motionBars: 0, worldMs: WORLD_MS, place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
const seen = (frame: WorldFrame, [x, y, z]: readonly number[]): [number, number] => {
  const { position, focalPx, axisX, horizonY } = frame.camera;
  const depth = position[2] - z!;
  return [axisX + (focalPx * (x! - position[0])) / depth, horizonY! - (focalPx * (y! - position[1])) / depth];
};
const staged = (frame: WorldFrame) => ({ camera: frame.camera, air: frame.air, objects: frame.objects });

describe('the ring the frame names', () => {
  it('moves nothing on the three reference frames: absent, null, or the config`s own circle', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as Layout[]) {
      const size = config.sizes[layout];
      const plain = staged(frameOf(formatOf(layout, size)));
      expect(staged(frameOf(formatOf(layout, size, null)))).toEqual(plain);
      const own = cameraConfig(config).ring[layout].seen;
      if (own) expect(staged(frameOf(formatOf(layout, size, { x: own.x, y: own.y, radiusPx: own.radiusPx })))).toEqual(plain);
    }
  });

  it('puts the world`s hour ring on the type`s circle at iPhone 375 by 667', () => {
    const without = frameOf(formatOf('iphone', SMALL, null));
    const withRing = frameOf(formatOf('iphone', SMALL, TYPES_RING));
    const hours = withRing.objects.filter((object) => HOUR.test(object.id));
    expect(hours.length).toBeGreaterThan(0);
    for (const hour of hours) {
      const [x, y] = seen(withRing, hour.at.position);
      expect(Math.abs(Math.hypot(x - TYPES_RING.x, y - TYPES_RING.y) - TYPES_RING.radiusPx)).toBeLessThan(ON_CIRCLE_PX);
    }
    // Without the word the world's ring stands where the kit's fitted scale puts it (MOTION 12.11): the iPhone layout's s is held at
    // 1.00 on this window, and the scaled reference stands in the frame's middle (SCREENS line 53), half the room it lacks cut a side.
    const own = cameraConfig(config).ring.iphone.seen!;
    const k = 1;
    const shift = { x: (SMALL.width - config.sizes.iphone.width * k) / 2, y: (SMALL.height - config.sizes.iphone.height * k) / 2 };
    const far = without.objects.filter((object) => HOUR.test(object.id)).map((hour) => seen(without, hour.at.position));
    for (const [x, y] of far) expect(Math.abs(Math.hypot(x - (own.x * k + shift.x), y - (own.y * k + shift.y)) - own.radiusPx * k)).toBeLessThan(ON_CIRCLE_PX);
    if (process.env.STAGE_OFFSETS) console.log(`ring: without the word ${(own.x * k + shift.x).toFixed(1)}, ${(own.y * k + shift.y).toFixed(1)} r ${(own.radiusPx * k).toFixed(1)}; with it the camera's focal ${withRing.camera.focalPx.toFixed(2)} (was ${without.camera.focalPx.toFixed(2)}), axis ${withRing.camera.axisX.toFixed(2)} (was ${without.camera.axisX.toFixed(2)}), horizon ${withRing.camera.horizonY!.toFixed(2)} (was ${without.camera.horizonY!.toFixed(2)})`);
    // Nothing staged moves in metres: the camera's lens and axis alone take the framing.
    expect(withRing.objects).toEqual(without.objects);
    expect(withRing.camera.position).toEqual(without.camera.position);
    expect(withRing.air).toEqual(without.air);
  });

  it('puts the point of light on the same circle', () => {
    const format = formatOf('iphone', SMALL, TYPES_RING);
    for (const hoursAhead of [0, 1.5, 7, 11.25]) {
      const point = ringPointAt(config, format, 19 * 60 + 42, hoursAhead)!;
      expect(Math.hypot(point.x - TYPES_RING.x, point.y - TYPES_RING.y)).toBeCloseTo(TYPES_RING.radiusPx, 9);
    }
  });

  it('takes no ring that is not a circle, and none on a layout with no ring', () => {
    const plain = staged(frameOf(formatOf('iphone', SMALL, null)));
    for (const bad of [{ x: Number.NaN, y: 364.5, radiusPx: 96.5 }, { x: 186, y: 364.5, radiusPx: 0 }, { x: 186, y: Number.POSITIVE_INFINITY, radiusPx: 96.5 }]) {
      expect(staged(frameOf(formatOf('iphone', SMALL, bad)))).toEqual(plain);
    }
    const size = config.sizes.desktop;
    expect(staged(frameOf(formatOf('desktop', size, TYPES_RING)))).toEqual(staged(frameOf(formatOf('desktop', size))));
  });
});
