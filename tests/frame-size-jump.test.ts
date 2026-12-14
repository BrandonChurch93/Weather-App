// A step of the window that is a jump (src/ui/frame/slide.ts, `sizeJumps`; kit/FAULTS.md row 568): the pure rule, and the
// rule of the pill part that leaves, by the numbers MEASURED Dec 13, 2026 on a visitor's own window (Now, 1194 by 834
// set to 393 by 852 in one step, the page's clock held and stepped 125 ms at a time: the pill of the layout left lay
// at 75,44, 244 by 44 px, on the date line and the hero for the first 1,000 ms of the move).
import { describe, expect, it } from 'vitest';
import { sizeJumps, underPill } from '../src/ui/frame/slide';

const size = (width: number, height: number): { width: number; height: number } => ({ width, height });

describe('a step of the window that is a jump', () => {
  it('iPad made iPhone in one step: the layout left would be drawn at a third of its size', () => {
    expect(sizeJumps('ipad', size(1194, 834), size(393, 852))).toBe(true);
  });

  it('Desktop made iPhone in one step', () => {
    expect(sizeJumps('desktop', size(1408, 792), size(393, 852))).toBe(true);
    expect(sizeJumps('desktop', size(1440, 900), size(393, 852))).toBe(true);
  });

  it('the other way is none: the iPhone layout is drawn at its own size in the wider window', () => {
    expect(sizeJumps('iphone', size(393, 852), size(1194, 834))).toBe(false);
    expect(sizeJumps('iphone', size(393, 852), size(1408, 792))).toBe(false);
  });

  it('a window dragged across a boundary is none, either way', () => {
    expect(sizeJumps('ipad', size(960, 834), size(890, 834))).toBe(false);
    expect(sizeJumps('iphone', size(890, 834), size(960, 834))).toBe(false);
    expect(sizeJumps('desktop', size(1408, 792), size(1260, 792))).toBe(false);
    expect(sizeJumps('ipad', size(1260, 792), size(1408, 792))).toBe(false);
  });

  it('between the two wide rests is none', () => {
    expect(sizeJumps('desktop', size(1408, 792), size(1194, 834))).toBe(false);
    expect(sizeJumps('ipad', size(1194, 834), size(1408, 792))).toBe(false);
  });
});

describe('the pill part that leaves, where its rest lies on a name that stands', () => {
  const none = (): number | undefined => undefined;
  // The iPhone's names that stand, at their rest: the place at the margin under the top inset, the hero under it, the round search button at the right.
  const here = new Map<string, readonly [number, number]>([['place', [20, 60]], ['hero', [20, 92]], ['search-field', [329, 60]]]);
  const stand = ['place', 'hero', 'search-field'];

  it('the iPad pill laid on the phone window (75,44, 244 by 44) lies on the place: it is not drawn, and the pill stands', () => {
    expect(underPill(here, (name) => (name === 'search-field' ? 44 : none()), 393, stand, { x: 74.5, y: 44, width: 244, height: 44 }).has('place')).toBe(true);
  });

  it('the phone pill laid on the iPad window (at the foot) lies on none: both parts are drawn', () => {
    const pad = new Map<string, readonly [number, number]>([['place', [44, 44]], ['hero', [44, 100]], ['search-field', [890, 44]]]);
    expect(underPill(pad, (name) => (name === 'search-field' ? 260 : none()), 1194, stand, { x: 481, y: 768, width: 233, height: 44 }).size).toBe(0);
  });
});
