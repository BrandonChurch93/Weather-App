// The insets of the instant inside a move between two sizes (law M11; src/app/insetsInMove.ts): they go with the
// pane from one end's to the other's, in whole px, and never step at the move's half.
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

  it('go with the pane and never step: from one px of width to the next no inset changes by more than 1 px', () => {
    let before = insetsInMove(ipad, iphone, ipad.width, ipad.height);
    const tops = new Set<number>();
    for (let width = ipad.width; width >= iphone.width; width -= 1) {
      const height = pane(ipad, iphone, (width - ipad.width) / (iphone.width - ipad.width)).height;
      const now = insetsInMove(ipad, iphone, width, height);
      for (const side of ['top', 'right', 'bottom', 'left'] as const) expect(Math.abs(now[side] - before[side])).toBeLessThanOrEqual(1);
      expect(now.top).toBeGreaterThanOrEqual(before.top);
      tops.add(now.top);
      before = now;
    }
    // Every whole px between the two ends is stood on: the old way had two values, 0 and 54.
    expect(tops.size).toBe(iphone.insets.top - ipad.insets.top + 1);
  });

  it('at the half of the way are half of the way, where the old way stepped from one end to the other', () => {
    const half = pane(ipad, iphone, 0.5);
    const at = insetsInMove(ipad, iphone, half.width, half.height);
    expect(at.top).toBe(Math.round((ipad.insets.top + iphone.insets.top) / 2));
    expect(at.bottom).toBe(Math.round((ipad.insets.bottom + iphone.insets.bottom) / 2));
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
