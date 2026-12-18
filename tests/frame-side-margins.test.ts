// A phone on its side (kit/spec/SCREENS.md 2, R02, R03): a Short or a Glance frame keeps the page's size; its margin
// clears the covered sides and its foot the covered bottom (src/ui/layout/layout.ts, `coveredMargin`, `coveredFoot`).
// Look only, lab only.
import { describe, expect, it } from 'vitest';
import { NO_INSETS, coveredFoot, coveredMargin, frameLayout } from '../src/ui/layout/layout';
import { controlPlaces } from '../src/ui/controls/places';

const SIDE = { top: 0, right: 59, bottom: 21, left: 59 };

describe('a phone on its side keeps the page\'s size and widens its margin', () => {
  it('the margin is the layout\'s own where nothing is covered further than it', () => {
    expect(coveredMargin(NO_INSETS, 12)).toBe(12);
    expect(coveredMargin({ top: 59, right: 0, bottom: 0, left: 0 }, 12)).toBe(12);
    expect(coveredMargin({ top: 0, right: 4, bottom: 10, left: 0 }, 12)).toBe(12);
    expect(frameLayout(852, 393).margin).toBe(12);
    expect(coveredFoot(NO_INSETS, 12)).toBe(12);
    expect(coveredFoot({ top: 0, right: 59, bottom: 4, left: 59 }, 12)).toBe(12);
    expect(frameLayout(852, 393).foot).toBe(12);
  });
  it('a covered side stands the margin at its inset + 6 px; a covered bottom stands the foot at its inset + 6 px', () => {
    expect(coveredMargin(SIDE, 12)).toBe(65);
    expect(coveredMargin({ top: 0, right: 0, bottom: 0, left: 47 }, 12)).toBe(53);
    expect(coveredMargin({ top: 0, right: 0, bottom: 21, left: 0 }, 12)).toBe(12);
    expect(coveredFoot(SIDE, 12)).toBe(27);
    expect(coveredFoot({ top: 0, right: 0, bottom: 21, left: 0 }, 12)).toBe(27);
  });
  it('the Short frame at 852 by 393 keeps the page\'s width and height, its top and its scale', () => {
    const plain = frameLayout(852, 393);
    const frame = frameLayout(852, 393, SIDE);
    expect(frame.layout).toBe('short');
    expect([frame.W, frame.H, frame.s, frame.top]).toEqual([plain.W, plain.H, plain.s, plain.top]);
    expect(frame.area).toEqual(plain.area);
    expect(frame.margin).toBe(65);
    expect(frame.foot).toBe(27);
    expect(frame.x(100, 'left')).toBe(plain.x(100, 'left'));
    expect(frame.y(100, 'bottom')).toBe(plain.y(100, 'bottom'));
  });
  it('the controls stand clear of both sides', () => {
    const frame = frameLayout(852, 393, SIDE);
    const map = controlPlaces(frame, 'map', false);
    expect(map.searchButton!.x + (map.searchButton!.width ?? 0)).toBe(852 - 65);
    expect(map.tabPill!.x).toBe(426);
    const storm = controlPlaces(frame, 'storm', true);
    expect(storm.backPill!.x).toBe(65);
  });
  it('the row of pages along the foot stands over the covered bottom, not over the side margin', () => {
    const row = controlPlaces(frameLayout(852, 393, SIDE), 'wind', true).bottomRow!;
    expect(row.y + row.height).toBeCloseTo(393 - 27, 6);
    const plain = controlPlaces(frameLayout(852, 393), 'wind', true).bottomRow!;
    expect(plain.y + plain.height).toBeCloseTo(393 - 12, 6);
  });
  it('the Glance frame takes the same margin; Desktop, iPad and Phone upright keep theirs', () => {
    expect(frameLayout(500, 300, SIDE).layout).toBe('glance');
    expect(frameLayout(500, 300, SIDE).margin).toBe(65);
    for (const [W, H] of [[1408, 792], [1194, 834], [393, 852]] as const) {
      expect(frameLayout(W, H, SIDE).margin).toBe(frameLayout(W, H).margin);
      expect(frameLayout(W, H, SIDE).foot).toBe(frameLayout(W, H).margin);
    }
  });
});
