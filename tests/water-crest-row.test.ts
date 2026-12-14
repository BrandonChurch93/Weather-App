import { describe, expect, it } from 'vitest';
import { foamBoxes, STORM, STORM_COLOUR_GLSL } from '../src/world/water/storm';

// LAB (the lead's rulings D1841 and D1845, Dec 14, 2026): on a phone on its side a breaking crest's white crossed the
// week row's words and the lower readings'. The foam thins under a word's box alone. The boxes here are the type
// seat's MEASURED ones (its mail of Dec 14), CSS px from the picture's top left: [width, height, the row's left,
// top, right, foot], at the largest text size it measured.
const ROWS: [number, number, number, number, number, number][] = [
  [560, 320, 333, 251, 538, 307],
  [568, 320, 334, 251, 545, 307],
  [640, 360, 335, 291, 617, 347],
  [740, 360, 334, 291, 718, 347],
  [667, 375, 24, 317, 643, 358],
  [852, 393, 37, 335, 815, 376],
  [932, 430, 43, 372, 889, 413],
];

describe('the foam under the words on a phone on its side (lab)', () => {
  it('holds the week row whole inside the row\'s box, at every size measured', () => {
    for (const [W, H, left, top, right, foot] of ROWS) {
      const { row, soft } = foamBoxes(W, H);
      // The foam is thinned whole from the soft edge inward: the measured box stands inside that.
      expect(row[0] + soft[0], `${W}x${H} left`).toBeLessThanOrEqual(left / W + 1e-9);
      expect(row[2] - soft[0], `${W}x${H} right`).toBeGreaterThanOrEqual(right / W - 1e-9);
      expect(row[1] + soft[1], `${W}x${H} foot`).toBeLessThanOrEqual((H - foot) / H + 1e-9);
      expect(row[3] - soft[1], `${W}x${H} top`).toBeGreaterThanOrEqual((H - top) / H - 1e-9);
    }
  });

  it('thins no more of the sea than the words stand on', () => {
    // In the right column the box leaves the left half of the sea whole; across the foot it stays under a fifth of the height.
    const column = foamBoxes(560, 320).row, across = foamBoxes(667, 375).row;
    expect(column[0]).toBeGreaterThan(0.55);
    expect(column[3]).toBeLessThan(0.25);
    expect(across[3]).toBeLessThan(0.2);
    // The lower readings' line: a strip under a tenth of the height, in the left column.
    const readings = foamBoxes(560, 320).readings;
    expect(readings[3] - readings[1]).toBeLessThan(0.12);
    expect(readings[2]).toBeLessThan(0.45);
    // The sun's words the judge read under 3 to 1 (x 162 to 214, y 273 to 292 at 560 x 320) stand inside it.
    const soft = foamBoxes(560, 320).soft;
    expect(readings[0] + soft[0]).toBeLessThanOrEqual(162 / 560);
    expect(readings[2] - soft[0]).toBeGreaterThanOrEqual(214 / 560 - 1e-9);
    expect(readings[1] + soft[1]).toBeLessThanOrEqual((320 - 292) / 320 + 1e-9);
    expect(readings[3] - soft[1]).toBeGreaterThanOrEqual((320 - 273) / 320 - 1e-9);
  });

  it('keeps a share of the foam under the words, and reads the boxes in the sea\'s colour', () => {
    expect(STORM.foamRow.keep).toBeGreaterThan(0);
    expect(STORM.foamRow.keep).toBeLessThan(1);
    expect(STORM_COLOUR_GLSL).toContain('uFoamRow.xy');
    expect(STORM_COLOUR_GLSL).toContain('uFoamRead.xy');
    expect(STORM_COLOUR_GLSL).toContain((1 - STORM.foamRow.keep).toFixed(3));
  });
});
