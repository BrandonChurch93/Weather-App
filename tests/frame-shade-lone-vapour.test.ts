// A LONE SCULPTURE UNDER THINNING VAPOUR (the lead's ruling D1887 (a), Dec 14, 2026; the world seat's line and measures, taken
// into src/scenes/shade.ts by the frame seat). `shadeKeepShare` of a lone sculpture on the way `cloud` is laid out for a body
// that leaves the frame's list at the move's half. A body whose vapour thins to nothing before the half left it with the field's
// cross only begun, and its box went whole in one frame. With a vapour under 1 the share is no more than the cross's own span
// times the vapour, so the field crosses as the body thins. Every case with a vapour of 1, and every other way, reads as it did.
import { describe, expect, it } from 'vitest';
import type { WorldArrival, WorldObject, WorldShade } from '../src/core/frame';
import { shadeKeepShare } from '../src/scenes/shade';
import { SHADE_CROSS_FROM, shadeGone } from '../src/world/shared/shade';

const arrival = (way: WorldArrival['way'], share: number, vapour = 1): WorldArrival => ({ way, share, vapour, glass: 1, opacity: 1, weatherBorn: true });
const sculpture = (given: WorldArrival): WorldObject[] => [{ id: 'now.sculpture', arrival: given } as unknown as WorldObject];
const SPAN = 1 - SHADE_CROSS_FROM;
const shade = (keepShare: number): WorldShade => ({ blocks: [], keep: [{ x: 0, y: 0, width: 10, height: 10 }], fallPx: 100, depth: 0.5, keepShare });
const smooth = (t: number): number => t * t * (3 - 2 * t);

describe('a lone sculpture whose vapour thins: its box goes with the vapour, not at one frame', () => {
  it('with a vapour of 1 the share is the lone law, as it was, at every share of the move', () => {
    for (const share of [0, 0.1, 0.25, 98 / 240, 0.45, 0.5, 0.55, 142 / 240, 0.75, 1]) {
      const whole = shadeKeepShare(sculpture(arrival('cloud', share, 1)), true);
      expect(whole).toBe(shadeKeepShare(sculpture({ ...arrival('cloud', share, 1), glass: 0.3 }), true));
      if (share === 0 || share === 1) expect(whole).toBe(1);
      if (share === 0.5) expect(whole).toBe(0);
    }
    expect(shadeKeepShare(sculpture(arrival('cloud', 0.25, 1)), true)).toBeCloseTo(1 - (60 * 94) / 98 / 120, 12);
  });

  it('with a vapour under 1 the share is no more than the cross\'s span times the vapour, and the lone law where that is less', () => {
    // Early in the move the lone law still says nearly whole; the thinning body brings the share down by its own vapour.
    expect(shadeKeepShare(sculpture(arrival('cloud', 0.1, 0.5)), true)).toBeCloseTo(SPAN * 0.5, 12);
    expect(shadeKeepShare(sculpture(arrival('cloud', 0.4, 0.04)), true)).toBeCloseTo(SPAN * 0.04, 12);
    expect(shadeKeepShare(sculpture(arrival('cloud', 0.4, 0)), true)).toBe(0);
    // Near the half the lone law is the lesser of the two and stands.
    expect(shadeKeepShare(sculpture(arrival('cloud', 0.5, 0.9)), true)).toBe(0);
    expect(shadeKeepShare(sculpture(arrival('cloud', 121 / 240, 0.9)), true)).toBeCloseTo(SPAN * (1 / 22), 12);
  });

  it('the field crosses by the vapour: none of the cross at a vapour of 1, all of it at 0, smooth between, and no step where the vapour first thins', () => {
    for (const vapour of [0.999, 0.75, 0.5, 0.25, 0.001]) {
      const share = shadeKeepShare(sculpture(arrival('cloud', 0.1, vapour)), true);
      expect(shadeGone(shade(share))).toBeCloseTo(smooth(1 - vapour), 9);
    }
    const whole = shadeGone(shade(shadeKeepShare(sculpture(arrival('cloud', 0.1, 1)), true)));
    const thinned = shadeGone(shade(shadeKeepShare(sculpture(arrival('cloud', 0.1, 0.999)), true)));
    expect(whole).toBe(0);
    expect(thinned).toBeLessThan(0.00001);
    expect(shadeGone(shade(shadeKeepShare(sculpture(arrival('cloud', 0.3, 0)), true)))).toBe(1);
  });

  it('a sculpture that is not lone, and the ways form, unform and fade, do not read the vapour', () => {
    for (const vapour of [1, 0.5, 0]) {
      expect(shadeKeepShare(sculpture(arrival('cloud', 0.3, vapour)), false)).toBe(1);
      expect(shadeKeepShare(sculpture(arrival('cloud', 0.3, vapour)))).toBe(1);
      expect(shadeKeepShare(sculpture(arrival('form', 0.25, vapour)), true)).toBe(0.25);
      expect(shadeKeepShare(sculpture(arrival('unform', 0.25, vapour)), true)).toBe(0.75);
      expect(shadeKeepShare(sculpture({ ...arrival('fade', 0.5, vapour), opacity: 0.4 }), true)).toBe(0.4);
    }
  });
});
