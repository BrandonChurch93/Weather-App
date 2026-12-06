import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BOW } from '../src/world/light/settings';
import { BOW_FRAG, bowFootOf } from '../src/world/light/bow';

// The bow's mark for the sea (fault 69): the mirror's depth says where the bow stands, so the water can give the
// bow's foot a tight image. What the numbers and the texts can say without a drawn frame is held here; that the
// mirror's picture keeps every pixel is measured on drawn frames (the report of Dec 6, 2026).
const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');

describe("the bow's mark for the sea", () => {
  it('the foot is where the two circles of the band cross the water, on the side the bow stands', () => {
    const radius = 0.6, share = BOW.bandShare, inner = radius * (1 - share);
    for (const centreY of [-0.3, -0.1, 0, 0.2]) {
      const right = bowFootOf(centreY, radius, share, 1), left = bowFootOf(centreY, radius, share, -1);
      const xOut = right.x + right.widthM / 2, xIn = right.x - right.widthM / 2;
      expect(Math.hypot(xOut, centreY)).toBeCloseTo(radius, 9);
      expect(Math.hypot(xIn, centreY)).toBeCloseTo(inner, 9);
      expect(right.widthM).toBeGreaterThan(0);
      expect(left.x).toBeCloseTo(-right.x, 12);
      expect(left.widthM).toBeCloseTo(right.widthM, 12);
    }
  });

  it('a band that does not cross the water whole has no foot', () => {
    const radius = 0.6, inner = radius * (1 - BOW.bandShare);
    expect(bowFootOf(inner, radius, BOW.bandShare, 1)).toEqual({ x: 0, widthM: 0 });
    expect(bowFootOf(-inner - 0.01, radius, BOW.bandShare, 1)).toEqual({ x: 0, widthM: 0 });
    expect(bowFootOf(radius + 1, radius, BOW.bandShare, -1)).toEqual({ x: 0, widthM: 0 });
  });

  it('only the mark drops faint light, and it writes depth alone, after the last draw into the mirror', () => {
    expect(BOW.mark.floor).toBeGreaterThan(0);
    expect(BOW.mark.floor).toBeLessThan(0.25 * BOW.strength);
    expect(BOW_FRAG).toContain('if(uBowMark > 0.0 && max(col.r, max(col.g, col.b)) < uBowMark) discard;');
    // the bow's own material hands 0 (nothing dropped); the mark's hands the named floor and writes no colour
    expect(pipeline).toContain('uBowMark: { value: 0 }');
    expect(pipeline).toMatch(/bowMarkMat = mat\(\{[^\n]*colorWrite: false, depthTest: true, depthWrite: true,[^\n]*uBowMark: \{ value: BOW\.mark\.floor \}/);
    // both paths: after the rain's mirrored draw, and after the registry's whole mirror pass; before the copies
    expect(pipeline).toMatch(/pass\(rtMirror, sRainMirror, camMirror, false\);\n\s*pass\(rtMirror, sBowMark, camMirror, false\);[^\n]*\n\s*mirrorCopies\(\);/);
    expect(pipeline).toMatch(/call\('mirror', rtMirror, true\);\n\s*if \(bowMirrored\) \{ r\.setRenderTarget\(rtMirror\); r\.render\(sBowMark, camMirror\); \}[^\n]*\n\s*mirrorCopies\(\);/);
  });
});
