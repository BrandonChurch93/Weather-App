// The close-up (the lead's D126): the showcase framing as a view a still can take. `diag=closeup` in capture on Desktop
// brings the camera nearer and leaves the world where it stands; the glass is seen where the approved picture shows it.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import type { Layout } from '../src/scenes/contract';
import { CLOSEUP_SEEN, CLOSEUP_VIEW } from '../src/scenes/now/settings';
import { SCULPTURE_ID } from '../src/scenes/plates';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const framing = config.framing as { horizonPx: number; boxPx: number; closeup: { minFill: number; maxFill: number } };
const WORLD_MS = Date.parse(config.showcase.moment);
const LEFT_OUT = /^now\.(ring|plate)\./;

const formatOf = (layout: Layout, diagnostic: string | null, capture = true, scale = 1): WorldFormat => ({
  layout, width: config.sizes[layout].width * scale, height: config.sizes[layout].height * scale, pixelRatio: 1, tier: 'final', capture, diagnostic,
});
const frameOf = (format: WorldFormat): WorldFrame =>
  stageFrame({ address: parseAddress('/', config), format, motionBars: 0, worldMs: WORLD_MS, place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
/** Where a level camera sees a point, CSS px of the frame. */
const seen = (frame: WorldFrame, [x, y, z]: readonly number[]): [number, number] => {
  const { position, focalPx, axisX, horizonY } = frame.camera;
  const depth = position[2] - z!;
  return [axisX + (focalPx * (x! - position[0])) / depth, horizonY! - (focalPx * (y! - position[1])) / depth];
};
/** The glass's box as seen, on the upright plane through its centre. */
const glassSeen = (frame: WorldFrame) => {
  const glass = frame.objects.find((object) => object.id === SCULPTURE_ID)!;
  const [x, y, z] = glass.at.position;
  const [w, h] = glass.box;
  const [x0, y1] = seen(frame, [x - w / 2, y - h / 2, z]);
  const [x1, y0] = seen(frame, [x + w / 2, y + h / 2, z]);
  return { x0, x1, y0, y1, water: seen(frame, [x, 0, z])[1] };
};

describe('the close-up', () => {
  const now = frameOf(formatOf('desktop', null));
  const close = frameOf(formatOf('desktop', CLOSEUP_VIEW));

  it('sees the glass where the approved picture shows it, the horizon on its row', () => {
    const box = glassSeen(close);
    if (process.env.STAGE_OFFSETS) console.log(`close-up: camera ${close.camera.position.map((n) => n.toFixed(4)).join(', ')}; glass ${box.x0.toFixed(1)} to ${box.x1.toFixed(1)} by ${box.y0.toFixed(1)} to ${box.y1.toFixed(1)}; water under it ${box.water.toFixed(1)}; horizon ${close.camera.horizonY}; fill ${((box.water - box.y0) / config.sizes.desktop.height).toFixed(3)}`);
    expect(Math.abs(box.x0 - CLOSEUP_SEEN.box.x0)).toBeLessThanOrEqual(framing.boxPx);
    expect(Math.abs(box.x1 - CLOSEUP_SEEN.box.x1)).toBeLessThanOrEqual(framing.boxPx);
    expect(Math.abs(box.y0 - CLOSEUP_SEEN.box.y0)).toBeLessThanOrEqual(framing.boxPx);
    expect(Math.abs(box.y1 - CLOSEUP_SEEN.box.y1)).toBeLessThanOrEqual(framing.boxPx);
    expect(Math.abs(close.camera.horizonY! - CLOSEUP_SEEN.horizonY)).toBeLessThanOrEqual(framing.horizonPx);
  });

  it('holds the sculpture uncut and, with its rain down to the water, fills the frame as `framing.closeup` asks', () => {
    const { width, height } = config.sizes.desktop;
    const box = glassSeen(close);
    expect(box.x0).toBeGreaterThan(0);
    expect(box.x1).toBeLessThan(width);
    expect(box.y0).toBeGreaterThan(0);
    expect(box.water).toBeLessThan(height);
    const fill = (box.water - box.y0) / height;
    expect(fill).toBeGreaterThanOrEqual(framing.closeup.minFill);
    expect(fill).toBeLessThanOrEqual(framing.closeup.maxFill);
  });

  it('moves the camera alone: what it keeps stands where Now has it, and the ring, the platforms and their icons are left out', () => {
    expect(close.objects.some((object) => LEFT_OUT.test(object.id))).toBe(false);
    expect(close.objects).toEqual(now.objects.filter((object) => !LEFT_OUT.test(object.id)));
    expect(close.air).toEqual(now.air);
    expect(close.camera.headingDeg).toBe(now.camera.headingDeg);
    expect(close.camera.focalPx).toBe(now.camera.focalPx);
    expect(close.camera.position[2]).toBeLessThan(now.camera.position[2]);
  });

  it('is taken in capture on Desktop only', () => {
    expect(frameOf(formatOf('desktop', CLOSEUP_VIEW, false))).toEqual({ ...frameOf(formatOf('desktop', null, false)), format: formatOf('desktop', CLOSEUP_VIEW, false) });
    for (const layout of ['ipad', 'iphone'] as Layout[]) expect(frameOf(formatOf(layout, CLOSEUP_VIEW))).toEqual({ ...frameOf(formatOf(layout, null)), format: formatOf(layout, CLOSEUP_VIEW) });
  });

  it('grows with the window: at twice the reference frame every seen figure is twice', () => {
    const twice = glassSeen(frameOf(formatOf('desktop', CLOSEUP_VIEW, true, 2)));
    const once = glassSeen(close);
    for (const key of ['x0', 'x1', 'y0', 'y1'] as const) expect(twice[key]).toBeCloseTo(once[key] * 2, 6);
  });
});
