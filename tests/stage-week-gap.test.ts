// LAB (the lead's D1946, road (a); lab only). The week row's platforms hang from the hour ring (the world is laid on the frame by
// the ring: `ringFraming`, src/scenes/camera.ts) and the day words stand at the week band's foot. On approved iPhone 01 the
// platforms' feet end 10 px over the words. In a tall window with no insets the ring's band has slack, and a ring at the band's
// middle carried the platforms up with it (30 px over the words at 393x852). Held here: the ring keeps the reference's distance
// over the week band wherever its band has slack, and does not move where it has none.
import { describe, expect, it } from 'vitest';

import { loadConfig } from '../src/core/config';
import { frameLayout } from '../src/ui/layout/layout';
import { PHONE_RING, ringSeen } from '../src/ui/screens/now/ringSeen';

const config = loadConfig();
const NONE = { top: 0, right: 0, bottom: 0, left: 0 };
/** The ring's centre over the week band's top on the reference frame, px (approved iPhone 01: the band's top 650, the centre 456). */
const CENTRE_OVER_WEEK = 194;
/** Tall windows by px with no insets (D1946, term (ii)). */
const TALL: readonly (readonly [number, number])[] = [[393, 852], [412, 915], [430, 932]];
/** Short windows by px with no insets: the ring is under its largest and its band has no slack. */
const SHORT: readonly (readonly [number, number])[] = [[360, 740], [375, 780], [390, 760]];

describe('the hour ring stays over the week band (lab, D1946 road (a))', () => {
  it('on the iPhone reference frame the ring is where the picture has it: (195, 456), radius 120', () => {
    const size = config.sizes.iphone;
    const frame = frameLayout(size.width, size.height, size.insets);
    expect(ringSeen(frame)).toEqual({ x: 195, y: 456, radiusPx: 120 });
    expect(frame.bands!.weekTop - ringSeen(frame)!.y).toBe(CENTRE_OVER_WEEK);
  });

  it.each(TALL)('in a %i x %i window with no insets the ring keeps the reference distance over the week band', (W, H) => {
    const frame = frameLayout(W, H, NONE);
    const ring = ringSeen(frame)!;
    // A phone wider than the reference is laid larger by the frame's scale (`frame.s`): the ring and the distance with it.
    expect(ring.radiusPx).toBeCloseTo(120 * frame.s, 9);
    expect(frame.bands!.weekTop - ring.y).toBeCloseTo(CENTRE_OVER_WEEK * frame.s, 9);
    // The slack is over the ring, not under it: the ring stands lower than its band's middle.
    expect(ring.y).toBeGreaterThan(frame.bands!.ringTop + frame.bands!.ringHeight / 2 - PHONE_RING.aboveBandMiddle * frame.s);
  });

  // LAB 2 (the lead's D1964 (4), lab only): the law of the lab before this one was that a short window's ring stays at its band's middle less 6 px. This lab changes that law, so the line is restated and not left red: the platforms' foot keeps its place under the week band's top.
  it.each(SHORT)('in a %i x %i window (the ring under its largest) the platforms\' foot keeps the reference distance under the week band\'s top', (W, H) => {
    const frame = frameLayout(W, H, NONE);
    const ring = ringSeen(frame)!;
    expect(ring.radiusPx).toBeLessThan(120);
    const foot = ring.y + (ring.radiusPx * PHONE_RING.platformFoot) / PHONE_RING.atRadius;
    expect(foot - frame.bands!.weekTop).toBeCloseTo(PHONE_RING.platformFootUnderWeek * frame.s, 9);
    // The ring stands lower than its band's middle less 6 px, where it was.
    expect(ring.y).toBeGreaterThan(frame.bands!.ringTop + frame.bands!.ringHeight / 2 - PHONE_RING.aboveBandMiddle * frame.s);
  });

  it.each([[375, 667], [360, 640], [320, 640]] as const)('in a %i x %i window (the week row has lost its platforms) the ring is at its band\'s middle less 6 px', (W, H) => {
    const frame = frameLayout(W, H, NONE);
    expect(frame.bands!.weekIcons).toBe(false);
    expect(ringSeen(frame)!.y).toBeCloseTo(frame.bands!.ringTop + frame.bands!.ringHeight / 2 - PHONE_RING.aboveBandMiddle * frame.s, 9);
  });
});
