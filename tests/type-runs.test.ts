// The tight box of a run of type and what it stands on (src/ui/frame/runs.ts; the lead's rulings of 11:40 AM MT,
// Dec 6, 2026: the ground of a run is judged inside the tight box of its glyphs; type on glass is judged against
// its panel). The arithmetic alone: the page's own read is checked on a drawn page by `tests/type-ground.mjs`.
import { describe, expect, it } from 'vitest';
import { ADVANCE_TRUST, clipped, inkOfColour, panelUnder, tightBox, type InkMetrics } from '../src/ui/frame/runs';
import { limitOfInk } from '../src/ui/frame/ink';

/** A line of capitals at 12 px: the font is 11.6 over and 2.9 under the baseline, a capital 8.7 over and nothing under. */
const CAPITALS: InkMetrics = { fontAscent: 11.6, fontDescent: 2.9, inkAscent: 8.7, inkDescent: 0, inkLeft: -1, inkRight: 39, advance: 40 };

describe('the tight box of a run', () => {
  it('is as high as the ink of its own letters, not as the line', () => {
    const tight = tightBox({ x: 100, y: 50, width: 40, height: 14.5 }, CAPITALS);
    expect(tight.y).toBeCloseTo(50 + 11.6 - 8.7, 6);
    expect(tight.height).toBeCloseTo(8.7, 6);
  });

  it('starts and ends across where the ink does', () => {
    const tight = tightBox({ x: 100, y: 50, width: 40, height: 14.5 }, CAPITALS);
    expect(tight.x).toBeCloseTo(101, 6);
    expect(tight.x + tight.width).toBeCloseTo(139, 6);
  });

  it('reaches under the baseline where a letter does', () => {
    const tight = tightBox({ x: 0, y: 0, width: 40, height: 14.5 }, { ...CAPITALS, inkDescent: 2.5 });
    expect(tight.y + tight.height).toBeCloseTo(11.6 + 2.5, 6);
  });

  it('follows a line the page draws at another size than the measure took', () => {
    // Twice as high and a tenth wider than the measure: each length follows its own way.
    const tight = tightBox({ x: 10, y: 20, width: 44, height: 29 }, CAPITALS);
    expect(tight.y).toBeCloseTo(20 + 2 * (11.6 - 8.7), 6);
    expect(tight.height).toBeCloseTo(2 * 8.7, 6);
    expect(tight.x).toBeCloseTo(11.1, 6);
    expect(tight.width).toBeCloseTo(41.8, 6);
  });

  it('never leaves the line: ink the measure puts outside is cut at the line', () => {
    const tight = tightBox({ x: 0, y: 0, width: 40, height: 14.5 }, { ...CAPITALS, inkAscent: 20, inkDescent: 9 });
    expect(tight.y).toBe(0);
    expect(tight.height).toBeCloseTo(14.5, 6);
  });

  it('keeps the line\'s own edges across where the measure and the page do not agree', () => {
    const far = { ...CAPITALS, advance: 40 * (1 + ADVANCE_TRUST) + 4 };
    const tight = tightBox({ x: 100, y: 50, width: 40, height: 14.5 }, far);
    expect(tight.x).toBe(100);
    expect(tight.width).toBe(40);
    // Down is the font's own measure and stands.
    expect(tight.height).toBeCloseTo(8.7, 6);
  });
});

describe('the ink of a computed colour', () => {
  it('reads white at a share, in each way a page writes it', () => {
    expect(inkOfColour('rgb(255, 255, 255)')).toEqual({ ink: 1, alpha: 1 });
    expect(inkOfColour('rgba(255, 255, 255, 0.76)')).toEqual({ ink: 0.76, alpha: 0.76 });
    expect(inkOfColour('rgb(255 255 255 / 0.85)')).toEqual({ ink: 0.85, alpha: 0.85 });
    expect(inkOfColour('color(srgb 1 1 1 / 0.74)')).toEqual({ ink: 0.74, alpha: 0.74 });
  });

  it('reads a colour that is not white by its name in the table', () => {
    expect(inkOfColour('rgb(154, 214, 255)')).toEqual({ ink: '#9ad6ff', alpha: 1 });
    expect(limitOfInk(inkOfColour('rgb(154, 214, 255)')!.ink)).toBe(0.099);
  });

  it('reads hidden type as no ink at all', () => {
    expect(inkOfColour('rgba(0, 0, 0, 0)')?.alpha).toBe(0);
    expect(inkOfColour('transparent')).toBeNull();
  });

  it('hands the row of the one table for each share', () => {
    expect(limitOfInk(inkOfColour('rgb(255, 255, 255)')!.ink)).toBe(0.183);
    expect(limitOfInk(inkOfColour('rgba(255, 255, 255, 0.76)')!.ink)).toBe(0.115);
  });
});

describe('what a run stands on', () => {
  const pill = { id: 'tabs', rect: { x: 100, y: 10, width: 300, height: 44 } };
  const sheet = { id: 'sheet', rect: { x: 0, y: 0, width: 500, height: 400 } };

  it('is the panel that holds its middle', () => {
    expect(panelUnder({ x: 120, y: 24, width: 40, height: 9 }, [pill])?.id).toBe('tabs');
  });

  it('is the open scene where no panel holds its middle', () => {
    expect(panelUnder({ x: 420, y: 24, width: 40, height: 9 }, [pill])).toBeNull();
    // A run that only touches the panel's edge with its end still stands on the scene.
    expect(panelUnder({ x: 380, y: 24, width: 60, height: 9 }, [pill])).toBeNull();
  });

  it('is the panel drawn last where two hold it', () => {
    expect(panelUnder({ x: 120, y: 24, width: 40, height: 9 }, [sheet, pill])?.id).toBe('tabs');
    expect(panelUnder({ x: 120, y: 24, width: 40, height: 9 }, [pill, sheet])?.id).toBe('sheet');
  });
});

describe('a run cut by its holder', () => {
  it('keeps the part inside', () => {
    expect(clipped({ x: 10, y: 10, width: 100, height: 10 }, { x: 0, y: 0, width: 60, height: 100 })).toEqual({ x: 10, y: 10, width: 50, height: 10 });
  });

  it('is nothing where it lies outside', () => {
    const cut = clipped({ x: 200, y: 10, width: 100, height: 10 }, { x: 0, y: 0, width: 60, height: 100 });
    expect(cut.width).toBe(0);
  });
});
