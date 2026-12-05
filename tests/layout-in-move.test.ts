// D58 (MOTION 9.3): inside a move between two sizes the interface lays out by the pane's width of the
// instant, coming from the layout the move left, with R04's 24 px of give at the 1300 px boundary.
import { describe, expect, it } from 'vitest';
import { frameLayout, layoutInMove, layoutOf } from '../src/ui/layout/layout';

const desktop = { width: 1408, height: 792 };
const ipad = { width: 1194, height: 834 };
/** The pane where it is `width` wide on the straight way between the two sizes. */
const on = (width: number) => ({ width, height: Math.round(792 + ((1408 - width) / (1408 - 1194)) * (834 - 792)) });

describe('layout inside a size move', () => {
  it('Desktop to iPad: Desktop holds through 1300 and the 24 px of give, and iPad takes over at 1276', () => {
    expect(layoutInMove(desktop, on(1408))).toBe('desktop');
    expect(layoutInMove(desktop, on(1300))).toBe('desktop');
    expect(layoutInMove(desktop, on(1299))).toBe('desktop');
    expect(layoutInMove(desktop, on(1277))).toBe('desktop');
    expect(layoutInMove(desktop, on(1276))).toBe('ipad');
    expect(layoutInMove(desktop, on(1194))).toBe('ipad');
  });
  it('iPad to Desktop: iPad holds through 1300 and the 24 px of give, and Desktop takes over at 1324', () => {
    expect(layoutInMove(ipad, on(1194))).toBe('ipad');
    expect(layoutInMove(ipad, on(1299))).toBe('ipad');
    expect(layoutInMove(ipad, on(1300))).toBe('ipad');
    expect(layoutInMove(ipad, on(1323))).toBe('ipad');
    expect(layoutInMove(ipad, on(1324))).toBe('desktop');
    expect(layoutInMove(ipad, on(1408))).toBe('desktop');
  });
  it('the same pane, 1290 wide, is Desktop on the way down and iPad on the way up, and an address alone is iPad', () => {
    expect(layoutInMove(desktop, on(1290))).toBe('desktop');
    expect(layoutInMove(ipad, on(1290))).toBe('ipad');
    expect(layoutOf(1290, on(1290).height)).toBe('ipad');
  });
  it('the frame the interface draws in is the same rule: frameLayout with the layout the move left', () => {
    for (const width of [1408, 1324, 1323, 1300, 1290, 1277, 1276, 1194]) {
      const at = on(width);
      expect(frameLayout(at.width, at.height, undefined, layoutOf(desktop.width, desktop.height)).layout).toBe(layoutInMove(desktop, at));
      expect(frameLayout(at.width, at.height, undefined, layoutOf(ipad.width, ipad.height)).layout).toBe(layoutInMove(ipad, at));
    }
  });
  it("iPad to iPhone, far from any give: the layout is the pane's own", () => {
    expect(layoutInMove(ipad, { width: 600, height: 845 })).toBe(layoutOf(600, 845));
  });
});
