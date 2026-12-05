// The five layouts (kit/spec/SCREENS.md 2): every line marked "Test:" that is arithmetic on the frame.
import { describe, expect, it } from 'vitest';
import { frameLayout, layoutOf, phoneBands, pickLayout, scaleOf, type LayoutName } from '../src/ui/layout/layout';

describe('R03, which layout a frame gets', () => {
  it('the table, row by row, on each side of every boundary', () => {
    const rows: [number, number, LayoutName][] = [
      [1300, 634, 'desktop'], [1299, 634, 'short'], [1300, 633, 'short'], [1299, 700, 'ipad'],
      [931, 651, 'ipad'], [930, 651, 'iphone'], [931, 650, 'short'], [1200, 650, 'short'],
      [320, 640, 'iphone'], [319, 640, 'glance'], [930, 640, 'iphone'], [931, 640, 'short'], [1000, 1000, 'ipad'], [940, 645, 'short'],
      [560, 320, 'short'], [559, 320, 'glance'], [560, 319, 'glance'], [200, 200, 'glance'],
    ];
    for (const [W, H, layout] of rows) expect(layoutOf(W, H), `${W} x ${H}`).toBe(layout);
  });
  it('a frame at least as tall as it is wide is a phone even when wide', () => {
    expect(layoutOf(640, 640)).toBe('iphone');
    expect(layoutOf(900, 640)).toBe('iphone');
  });
  it('the three reference frames get their own layout at s 1', () => {
    for (const [W, H, layout] of [[1408, 792, 'desktop'], [1194, 834, 'ipad'], [393, 852, 'iphone']] as const) {
      const frame = frameLayout(W, H);
      expect([frame.layout, frame.s]).toEqual([layout, 1]);
    }
  });
  it('the scale: Desktop and iPad as one piece, iPhone held between 1.00 and 1.60', () => {
    expect(scaleOf('desktop', 1920, 1080)).toBeCloseTo(1920 / 1408, 6);
    expect(scaleOf('desktop', 1300, 634)).toBeCloseTo(634 / 792, 6);
    expect(scaleOf('desktop', 1300, 634)).toBeGreaterThanOrEqual(0.8);
    expect(scaleOf('ipad', 931, 651)).toBeGreaterThanOrEqual(0.779);
    expect(scaleOf('iphone', 360, 640)).toBe(1);
    expect(scaleOf('iphone', 900, 2000)).toBe(1.6);
    expect(scaleOf('short', 704, 396)).toBe(1);
  });
  it('iPad upright, 834 x 1194 px, gets the iPhone layout at s 1.40 in a centred column no wider than 0.62 H', () => {
    const frame = frameLayout(834, 1194);
    expect(frame.layout).toBe('iphone');
    expect(frame.s).toBeCloseTo(1.4, 2);
    expect(frame.area.width).toBeCloseTo(0.62 * 1194, 6);
    expect(frame.area.x).toBeCloseTo((834 - 0.62 * 1194) / 2, 6);
  });
  it('Desktop at 200% zoom, 704 x 396 px, draws the Short layout', () => {
    expect(frameLayout(704, 396).layout).toBe('short');
  });
  it('the smallest frame with the full app is 360 x 640 px', () => {
    expect(layoutOf(360, 640)).toBe('iphone');
  });
  it('the frame list of section 2 gets a full layout everywhere', () => {
    const list: [number, number, LayoutName][] = [
      [360, 640, 'iphone'], [375, 667, 'iphone'], [393, 852, 'iphone'], [430, 932, 'iphone'], [834, 1194, 'iphone'], [1024, 768, 'ipad'],
      [1194, 834, 'ipad'], [1366, 650, 'desktop'], [1408, 792, 'desktop'], [1920, 1080, 'desktop'], [2560, 1440, 'desktop'], [3440, 1440, 'desktop'],
    ];
    for (const [W, H, layout] of list) expect(layoutOf(W, H), `${W} x ${H}`).toBe(layout);
  });
});

describe('the very wide monitor', () => {
  it('at 3440 x 1440 px the left block sits at x 50 s', () => {
    const frame = frameLayout(3440, 1440);
    expect(frame.x(50)).toBeCloseTo(50 * frame.s, 6);
    expect(frame.area.x + frame.margin).toBeCloseTo(50 * frame.s, 6);
  });
  it('at 5120 x 1440 px it sits at x 832 + 50 s, and the right block mirrors it', () => {
    const frame = frameLayout(5120, 1440);
    expect(frame.s).toBeCloseTo(1440 / 792, 6);
    expect(frame.x(50)).toBeCloseTo(832 + 50 * frame.s, 6);
    expect(frame.area.width).toBeCloseTo(2.4 * 1440, 6);
    expect(frame.x(1408 - 50, 'right')).toBeCloseTo(5120 - 832 - 50 * frame.s, 6);
  });
  it('blocks hold to their own edge when the frame is wider or taller than the scaled reference', () => {
    const frame = frameLayout(1920, 900); // s = 900 / 792, wider than the reference
    expect(frame.x(50, 'left')).toBeCloseTo(50 * frame.s, 6);
    expect(frame.x(1358, 'right')).toBeCloseTo(1920 - 50 * frame.s, 6);
    expect(frame.x(704, 'centre')).toBeCloseTo(960, 6);
    expect(frame.y(742, 'bottom')).toBeCloseTo(900 - 50 * frame.s, 6);
    expect(frame.y(50, 'top')).toBeCloseTo(50 * frame.s, 6);
  });
});

describe('R04, 24 px of give', () => {
  it('at H 792 px, sweeping W from 1260 to 1340 px and back changes layout once each way, at 1324 up and 1276 down', () => {
    let layout = pickLayout(1260, 792);
    expect(layout).toBe('ipad');
    const changes: [string, number, LayoutName][] = [];
    for (let W = 1261; W <= 1340; W += 1) {
      const next = pickLayout(W, 792, layout);
      if (next !== layout) changes.push(['up', W, next]);
      layout = next;
    }
    for (let W = 1339; W >= 1260; W -= 1) {
      const next = pickLayout(W, 792, layout);
      if (next !== layout) changes.push(['down', W, next]);
      layout = next;
    }
    expect(changes).toEqual([['up', 1324, 'desktop'], ['down', 1276, 'ipad']]);
  });
  it('a frame resting on a boundary keeps the layout it had', () => {
    expect(pickLayout(1300, 792, 'ipad')).toBe('ipad');
    expect(pickLayout(1299, 792, 'desktop')).toBe('desktop');
    expect(pickLayout(1300, 792, null)).toBe('desktop');
  });
  it('a frame far past a boundary takes the new layout whatever it had', () => {
    expect(pickLayout(393, 852, 'desktop')).toBe('iphone');
    expect(pickLayout(1408, 792, 'iphone')).toBe('desktop');
  });
  it('the give works on height as well', () => {
    expect(pickLayout(1408, 620, 'desktop')).toBe('desktop');
    expect(pickLayout(1408, 610, 'desktop')).toBe('short');
  });
});

describe('R02, insets and the top', () => {
  it('on iPhone things at the top sit at y 60 with a 54 px inset', () => {
    const frame = frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 });
    expect(frame.top).toBe(60);
    expect(frame.y(60)).toBe(60);
    expect(frame.margin).toBe(20);
  });
  it('with no inset they sit at the margin', () => {
    expect(frameLayout(393, 852).top).toBe(20);
    expect(frameLayout(1408, 792).top).toBe(50);
    expect(frameLayout(1194, 834).top).toBe(44);
  });
});

describe('the band arithmetic of the short phone', () => {
  it('393 x 852 px gives a ring band 356 px tall, from y 284 to 640, and r 120 px', () => {
    const bands = phoneBands(852, 54);
    expect([bands.ringTop, bands.ringHeight, bands.ringRadius, bands.steps]).toEqual([284, 356, 120, 0]);
    expect(bands.ringTop + bands.ringHeight).toBe(640);
    expect([bands.heroNumeral, bands.heroHeight, bands.weekHeight, bands.weekIcons]).toEqual([112, 154, 126, true]);
    expect(bands.tabPillTop + bands.tabPillHeight + 22).toBe(852);
  });
  it('375 x 667 px with a 20 px top inset gives a band 309 px tall and r 96 px after all three steps', () => {
    const bands = phoneBands(667, 20);
    expect([bands.ringHeight, Math.floor(bands.ringRadius), bands.steps]).toEqual([309, 96, 3]);
    expect([bands.heroNumeral, bands.heroHeight, bands.weekHeight, bands.weekIcons]).toEqual([88, 130, 60, false]);
  });
  it('360 x 640 px with a 24 px top inset gives a band 278 px tall and r 81 px', () => {
    const bands = phoneBands(640, 24);
    expect([bands.ringHeight, bands.ringRadius, bands.steps]).toEqual([278, 81, 3]);
  });
  it('the steps stop as soon as r reaches 80 px, and r is never more than 120 s', () => {
    expect(phoneBands(800, 47).steps).toBe(0);
    expect(phoneBands(932, 59).ringRadius).toBe(120);
    const oneStep = phoneBands(736, 20);
    expect(oneStep.steps).toBeGreaterThan(0);
    expect(oneStep.ringRadius).toBeGreaterThanOrEqual(80);
    expect(phoneBands(736 + 24, 20).steps).toBeLessThan(oneStep.steps + 1);
  });
  it('the frame carries the bands on the iPhone layout only', () => {
    expect(frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 }).bands?.ringRadius).toBe(120);
    expect(frameLayout(1408, 792).bands).toBeNull();
  });
});
