// The turn of a move on the sheets (order 278, Dec 12, 2026; WORLD's find: the bands and rags on the hurricane's spiral
// and the white on Windy's streams cut in one frame where the mover swaps two kinds' bodies). The mover thins a body to
// its least opacity and swaps it; a sheet that lies on it takes that opacity cubed, so it is all but gone by the turn.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { KIND_BODIES } from '../src/motion/travellers';
import { TURN, sheetShare } from '../src/world/vapour/sheet';

const text = readFileSync('src/world/vapour/sheet.ts', 'utf8');

describe('the turn of a move on the sheets', () => {
  it('is whole at rest and with no arrival, and nothing with no vapour or no opacity', () => {
    expect(sheetShare({})).toBe(1);
    expect(sheetShare({ arrival: { vapour: 1, opacity: 1 } })).toBe(1);
    expect(sheetShare({ arrival: { vapour: 0, opacity: 1 } })).toBe(0);
    expect(sheetShare({ arrival: { vapour: 1, opacity: 0 } })).toBe(0);
  });

  it("stands under a fiftieth of its cover at the mover's least opacity, where the bodies are swapped", () => {
    expect(KIND_BODIES.least).toBeGreaterThan(0);
    expect(sheetShare({ arrival: { vapour: 1, opacity: KIND_BODIES.least } })).toBeLessThan(0.02);
    expect(sheetShare({ arrival: { vapour: 1, opacity: KIND_BODIES.least } })).toBeLessThan(KIND_BODIES.least / 10);
  });

  it('rises with the opacity with no step: no two opacities a hundredth apart differ by more than a twentieth', () => {
    let last = 0;
    for (let i = 0; i <= 100; i++) {
      const now = sheetShare({ arrival: { vapour: 1, opacity: i / 100 } });
      expect(now).toBeGreaterThanOrEqual(last); expect(now - last).toBeLessThan(0.05);
      last = now;
    }
    expect(TURN.power).toBeGreaterThan(1);
  });

  it("is what the bands, Windy's vapour and the tornado's wisps take for their cover", () => {
    expect(text).toContain('k = B.cover * sheetShare(o)');
    expect(text).toContain('k = W.cover * sheetShare(o)');
    expect(text).toContain('k = T.cover * sheetShare(o)');
  });
});
