// THE HOURS AS THEY ARE SEEN (the frame's ask of Dec 10, 2026, 1:00 AM MT; the lead's word of 1:06 AM MT, point 3): one function
// for the frame, each hour of the ring where the frame's own camera shows it and how much of it is here, so the frame's hour
// words can ride an hour that travels and thin with one that leaves (kit/spec/MOTION.md, Size to size, Tablet to desktop). Held
// here: at rest the twelve stand on the ring's seen circle, 30 degrees apart, whole; it follows the camera, a moved hour and an
// hour's own arrival; Desktop has none.
import { describe, expect, it } from 'vitest';

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import type { WorldArrival, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { RING_PART, hoursSeen, ringSeen } from '../src/scenes/ring';
import { FIRST_PLACE_AT } from '../src/scenes/settings';

const config = loadConfig();
/** A px: an hour at rest is seen on the ring's circle to within this. */
const WITHIN_PX = 1;
const HOURS = 12;
const STEP_DEG = 360 / HOURS;
const RAD = Math.PI / 180;

function staged(layout: 'desktop' | 'ipad' | 'iphone'): WorldFrame {
  const address = parseAddress('/now?mode=capture', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null };
  return stageFrame({ address, format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
}
/** The frame with one change made to every hour of the ring whose clock position the test names. */
function withHours(frame: WorldFrame, which: (hour: number) => boolean, change: (object: WorldFrame['objects'][number]) => WorldFrame['objects'][number]): WorldFrame {
  return { ...frame, objects: frame.objects.map((object) => (object.part === RING_PART && typeof object.values.hour === 'number' && which(object.values.hour) ? change(object) : object)) };
}
const arrival = (way: WorldArrival['way'], share: number, opacity = 1): WorldArrival => ({ way, share, vapour: 1, glass: 1, opacity, weatherBorn: false });

describe('the hours of the ring as they are seen on a frame', () => {
  it.each(['iphone', 'ipad'] as const)('at rest on %s the twelve stand whole on the ring\'s seen circle, 30 degrees apart from twelve o\'clock', (layout) => {
    const frame = staged(layout);
    const ring = ringSeen(frame)!;
    const hours = hoursSeen(frame)!;
    expect(hours).toHaveLength(HOURS);
    hours.forEach((one, place) => {
      expect(one).not.toBeNull();
      expect(one!.hour).toBe(place);
      expect(one!.seen).toBe(1);
      expect(Math.abs(one!.x - (ring.x + ring.radiusPx * Math.sin(place * STEP_DEG * RAD)))).toBeLessThan(WITHIN_PX);
      expect(Math.abs(one!.y - (ring.y - ring.radiusPx * Math.cos(place * STEP_DEG * RAD)))).toBeLessThan(WITHIN_PX);
      expect(one!.widthPx).toBeGreaterThan(0);
    });
    expect(new Set(hours.map((one) => one!.k)).size).toBe(HOURS);
  });

  it('follows the camera of the frame it is asked of: twice the lens, twice the width and twice the way from the axis', () => {
    const frame = staged('ipad');
    const seen = hoursSeen(frame)!;
    const twice = hoursSeen({ ...frame, camera: { ...frame.camera, focalPx: frame.camera.focalPx * 2 } })!;
    seen.forEach((one, place) => {
      expect(twice[place]!.widthPx).toBeCloseTo(one!.widthPx * 2, 6);
      expect(twice[place]!.x - frame.camera.axisX).toBeCloseTo((one!.x - frame.camera.axisX) * 2, 6);
    });
  });

  it('follows an hour the mover has carried off the ring, and leaves the others where they stand', () => {
    const frame = staged('ipad');
    const rest = hoursSeen(frame)!;
    const moved = hoursSeen(withHours(frame, (hour) => hour === 2, (object) => ({ ...object, at: { ...object.at, position: [object.at.position[0] + 0.1, object.at.position[1], object.at.position[2]], scale: [0.5, 0.5, 0.5] } })))!;
    expect(moved[2]!.x).toBeGreaterThan(rest[2]!.x + WITHIN_PX);
    expect(moved[2]!.y).toBeCloseTo(rest[2]!.y, 6);
    expect(moved[2]!.widthPx).toBeCloseTo(rest[2]!.widthPx / 2, 6);
    expect(moved[3]).toEqual(rest[3]);
  });

  it('says how much of an hour is here by its own arrival: what is left of an unform, the share done of a form, a fade\'s opacity, whole under vapour', () => {
    const frame = staged('ipad');
    const leaving = hoursSeen(withHours(frame, (hour) => hour >= 6, (object) => ({ ...object, arrival: arrival('unform', 0.25) })))!;
    expect(leaving[6]!.seen).toBeCloseTo(0.75, 9);
    expect(leaving[0]!.seen).toBe(1);
    expect(hoursSeen(withHours(frame, () => true, (object) => ({ ...object, arrival: arrival('form', 0.4) })))![4]!.seen).toBeCloseTo(0.4, 9);
    expect(hoursSeen(withHours(frame, () => true, (object) => ({ ...object, arrival: arrival('fade', 0.5, 0.3) })))![4]!.seen).toBeCloseTo(0.3, 9);
    expect(hoursSeen(withHours(frame, () => true, (object) => ({ ...object, arrival: arrival('cloud', 0.5) })))![4]!.seen).toBe(1);
  });

  it('is null on Desktop at rest, which has no hour of the ring', () => {
    expect(hoursSeen(staged('desktop'))).toBeNull();
  });
});
