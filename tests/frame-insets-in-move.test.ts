// The insets of the instant inside a move between two sizes (law M11; src/app/insetsInMove.ts): they go with the
// pane from one end's to the other's: whole px at the two ends, the linear mix between them, and never a step
// (restated by the lead's word of Dec 9, 2026, 9:15 PM MT: before, every instant was rounded to whole px, and the top
// stood for some frames and stepped a px in others).
import { describe, expect, it } from 'vitest';
import type { AppConfig } from '../src/core/config';
import { readJson } from './helpers';
import { insetsInMove, paneShare, type SizeEnd } from '../src/app/insetsInMove';

const config = readJson<AppConfig>('config/showcase.json');
const end = (name: 'desktop' | 'ipad' | 'iphone'): SizeEnd => ({ width: config.sizes[name].width, height: config.sizes[name].height, insets: config.sizes[name].insets });
const ipad = end('ipad');
const iphone = end('iphone');
/** The pane on the straight way from `a` to `b`, in whole px as the runtime moves it. */
const pane = (a: SizeEnd, b: SizeEnd, share: number) => ({ width: Math.round(a.width + (b.width - a.width) * share), height: Math.round(a.height + (b.height - a.height) * share) });

describe('the insets inside a move between two sizes', () => {
  it('are each end\'s own at that end, both ways', () => {
    expect(insetsInMove(ipad, iphone, ipad.width, ipad.height)).toEqual(ipad.insets);
    expect(insetsInMove(ipad, iphone, iphone.width, iphone.height)).toEqual(iphone.insets);
    expect(insetsInMove(iphone, ipad, iphone.width, iphone.height)).toEqual(iphone.insets);
    expect(insetsInMove(iphone, ipad, ipad.width, ipad.height)).toEqual(ipad.insets);
  });

  it('go with the pane and never step: between the ends each inset is the linear mix of the two ends\' by the pane\'s share', () => {
    let before = insetsInMove(ipad, iphone, ipad.width, ipad.height);
    for (let width = ipad.width; width >= iphone.width; width -= 1) {
      const height = pane(ipad, iphone, (width - ipad.width) / (iphone.width - ipad.width)).height;
      const now = insetsInMove(ipad, iphone, width, height);
      const share = paneShare(ipad, iphone, width, height);
      for (const side of ['top', 'right', 'bottom', 'left'] as const) {
        expect(now[side]).toBeCloseTo(ipad.insets[side] + (iphone.insets[side] - ipad.insets[side]) * share, 9);
        expect(Math.abs(now[side] - before[side])).toBeLessThan(1);
      }
      expect(now.top).toBeGreaterThanOrEqual(before.top);
      // From one px of width to the next the top goes on by the same part of a px: it never stands and never steps.
      if (width < ipad.width) expect(now.top - before.top).toBeCloseTo((iphone.insets.top - ipad.insets.top) / (ipad.width - iphone.width), 9);
      before = now;
    }
    // Whole px at the two ends, each end's own.
    expect(insetsInMove(ipad, iphone, ipad.width, ipad.height).top).toBe(ipad.insets.top);
    expect(before.top).toBe(iphone.insets.top);
  });

  it('at the half of the way are half of the way, not rounded, where the old way stepped from one end to the other', () => {
    const at = insetsInMove(ipad, iphone, (ipad.width + iphone.width) / 2, (ipad.height + iphone.height) / 2);
    expect(at.top).toBeCloseTo((ipad.insets.top + iphone.insets.top) / 2, 9);
    expect(at.bottom).toBeCloseTo((ipad.insets.bottom + iphone.insets.bottom) / 2, 9);
  });

  it('read the way off the height where the two ends are one width, and stand on the arriving end where they are one size', () => {
    const tall: SizeEnd = { width: 393, height: 600, insets: { top: 10, right: 0, bottom: 0, left: 0 } };
    expect(paneShare(tall, iphone, 393, (600 + iphone.height) / 2)).toBeCloseTo(0.5, 9);
    expect(paneShare(iphone, iphone, 393, 852)).toBe(1);
    expect(paneShare(ipad, iphone, 5000, 0)).toBe(0);
    expect(paneShare(ipad, iphone, 0, 0)).toBe(1);
  });

  it('between two sizes with no insets are none (Desktop and iPad)', () => {
    const desktop = end('desktop');
    expect(insetsInMove(desktop, ipad, 1300, 815)).toEqual({ top: 0, right: 0, bottom: 0, left: 0 });
  });
});
