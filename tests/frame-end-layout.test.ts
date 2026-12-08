// The END of a size move is laid in the END's own layout (the lead's ruling of Dec 8, 2026, 2:31 PM MT; MOTION 12.12,
// "no step over 6%"). In a move between two sizes the stage draws both ends on the frame of the instant, and asks the
// page for each end's ring, week row, panels and cells with the end's size and the END'S LAYOUT (`FaceSize.layout`).
// The page answered by `frameLayout(W, H, insets, size.layout)`, whose fourth word is R04's `before`: the layout is
// then PICKED for the instant's size with 24 px of give, so the iPhone end was handed the iPad's circle past 955 px
// and none past 1300 px, and Now's camera stepped 13.48% in one frame (the stage's measure on the page). The frame of
// an end is laid in the layout named, whatever the instant's size.
import { describe, expect, it } from 'vitest';
import type { AppConfig } from '../src/core/config';
import { weekColumns } from '../src/ui/frame/week';
import { frameLayout, type FrameLayout, type Insets, type LayoutName } from '../src/ui/layout/layout';
import { ringSeen } from '../src/ui/screens/now/ringSeen';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const NONE: Insets = { top: 0, right: 0, bottom: 0, left: 0 };
/** The frame of an end: the layout named, not picked. */
const endFrame = frameLayout as unknown as (W: number, H: number, insets: Insets, before: LayoutName | null, as: LayoutName) => FrameLayout;
/** The sizes of a recorded sweep between two reference frames: 121 frames, the first and the last the two frames. */
function sweep(a: 'desktop' | 'ipad' | 'iphone', b: 'desktop' | 'ipad' | 'iphone'): [number, number][] {
  const from = config.sizes[a], to = config.sizes[b];
  return Array.from({ length: 121 }, (_, i) => [from.width + ((to.width - from.width) * i) / 120, from.height + ((to.height - from.height) * i) / 120]);
}
const MOVES = [['iphone', 'desktop'], ['desktop', 'iphone'], ['iphone', 'ipad'], ['ipad', 'iphone'], ['ipad', 'desktop'], ['desktop', 'ipad']] as const;

describe('the end of a size move is laid in its own layout', () => {
  it('the stage\'s two frames: the iPhone end at 951 x 819 and at 964 x 818 is iPhone\'s, and its ring\'s radius within 6%', () => {
    const before = endFrame(951, 819, NONE, null, 'iphone'), after = endFrame(964, 818, NONE, null, 'iphone');
    expect([before.layout, after.layout]).toEqual(['iphone', 'iphone']);
    const r0 = ringSeen(before)!.radiusPx, r1 = ringSeen(after)!.radiusPx;
    expect(Math.abs(r1 - r0) / r0).toBeLessThan(0.06);
  });

  it.each(MOVES)('%s to %s: each end\'s frame is its own layout\'s on all 121 frames', (a, b) => {
    for (const end of [a, b]) {
      const layouts = new Set(sweep(a, b).map(([W, H]) => endFrame(W, H, NONE, null, end).layout));
      expect([end, [...layouts]]).toEqual([end, [end]]);
    }
  });

  it.each(MOVES)('%s to %s: an end with a ring has one on every frame, its radius never stepping over 6%', (a, b) => {
    for (const end of [a, b]) {
      if (end === 'desktop') continue;
      const rings = sweep(a, b).map(([W, H]) => ringSeen(endFrame(W, H, NONE, null, end)));
      expect([end, rings.filter((ring) => ring === null).length]).toEqual([end, 0]);
      let worst = 0;
      for (let i = 1; i < rings.length; i += 1) {
        const was = rings[i - 1]!, now = rings[i]!;
        worst = Math.max(worst, Math.abs(now.radiusPx - was.radiusPx) / was.radiusPx);
      }
      expect(worst, `${end} end, the greatest step of the ring's radius between two frames`).toBeLessThan(0.06);
    }
  });

  it.each(MOVES)('%s to %s: each end has its week row\'s columns on every frame', (a, b) => {
    for (const end of [a, b]) {
      const missing = sweep(a, b).filter(([W, H]) => weekColumns(endFrame(W, H, end === 'iphone' ? config.sizes.iphone.insets : NONE, null, end)) === null).length;
      expect([end, missing]).toEqual([end, 0]);
    }
  });

  it('a frame with no layout named is picked as it was (R03, R04)', () => {
    expect(frameLayout(964, 818).layout).toBe('ipad');
    expect(frameLayout(940, 838, NONE, 'iphone').layout).toBe('iphone');
    expect(frameLayout(960, 838, NONE, 'iphone').layout).toBe('ipad');
  });
});
