// THE RING AS IT IS SEEN (the lead's order of Dec 10, 2026, 12:10 AM and 12:20 AM MT, point (e)): one function for the frame, the
// ring's seen centre and radius in CSS px of the frame, so the frame's hour words can ride the ring through a change of size
// (kit/spec/MOTION.md, Size to size: "the ring keeps its size and slides and rises as a whole"). Held here: at rest it is the
// circle the config gives on iPhone and iPad; it follows the camera of the frame it is asked of; Desktop has none.
import { describe, expect, it } from 'vitest';

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { ringOnFrame } from '../src/scenes/camera';
import { ringSeen } from '../src/scenes/ring';
import { FIRST_PLACE_AT } from '../src/scenes/settings';

const config = loadConfig();
/** A px: the ring at rest is seen on the circle it was handed to within this. */
const WITHIN_PX = 1;

function staged(layout: 'desktop' | 'ipad' | 'iphone') {
  const address = parseAddress('/now?mode=capture', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null };
  return stageFrame({ address, format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
}

describe('the ring as it is seen on a frame', () => {
  it.each(['iphone', 'ipad'] as const)('at rest on %s it is the circle the frame was handed', (layout) => {
    const frame = staged(layout);
    const handed = ringOnFrame(config, frame.format);
    const seen = ringSeen(frame);
    expect(handed).not.toBeNull();
    expect(seen).not.toBeNull();
    expect(Math.abs(seen!.x - handed!.x)).toBeLessThan(WITHIN_PX);
    expect(Math.abs(seen!.y - handed!.y)).toBeLessThan(WITHIN_PX);
    expect(Math.abs(seen!.radiusPx - handed!.radiusPx)).toBeLessThan(WITHIN_PX);
  });

  it('follows the camera of the frame it is asked of: twice the lens, twice the radius, about the same axis', () => {
    const frame = staged('iphone');
    const seen = ringSeen(frame)!;
    const twice = ringSeen({ ...frame, camera: { ...frame.camera, focalPx: frame.camera.focalPx * 2 } })!;
    expect(twice.radiusPx).toBeCloseTo(seen.radiusPx * 2, 6);
    expect(twice.x - frame.camera.axisX).toBeCloseTo((seen.x - frame.camera.axisX) * 2, 6);
    const aside = ringSeen({ ...frame, camera: { ...frame.camera, axisX: frame.camera.axisX + 40, horizonY: (frame.camera.horizonY ?? 0) + 25 } })!;
    expect(aside.x).toBeCloseTo(seen.x + 40, 6);
    expect(aside.y).toBeCloseTo(seen.y + 25, 6);
    expect(aside.radiusPx).toBeCloseTo(seen.radiusPx, 6);
  });

  it('is null on Desktop, which has no ring', () => {
    expect(ringSeen(staged('desktop'))).toBeNull();
  });
});
