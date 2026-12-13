// THE FORM OF I29'S STRANDS (the lead's fault row of Dec 11, 2026, 7:03 PM MT: "the approved cuts are glossy glass with vapour; ours are thin pale matte outlines"; the approved cut Free smoke
// 512x512). Until Dec 12, 2026 Smoke's strands were thin (0.07 of the span) with one wave and a hooked top, in the bolt's hard rim, before a sun of 0.86 of the span. Held here: the cut's form
// (thick wisps of 0.10, pointed at foot and top, no hook, more than one wave, the middle one the tallest, before a sun the wisps stand over and under) in the bars' frosted gloss; the same
// thickness at both scales (at 1.45 times it they hid the sun on iPhone's week row); the mesh closed and inside the span.
import { describe, expect, it } from 'vitest';
import { openEdges, strandsMesh } from '../src/world/family/geometry';
import { dressOf, iconPieces } from '../src/world/family/index';
import { GLOSS, SMOKE } from '../src/world/family/settings';

const SPAN = 0.05, SCALES = ['medium', 'small'] as const;
const box = (positions: ArrayLike<number>) => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (let n = 0; n < positions.length; n += 3) { x0 = Math.min(x0, positions[n]); x1 = Math.max(x1, positions[n]); y0 = Math.min(y0, positions[n + 1]); y1 = Math.max(y1, positions[n + 1]); } return { x0: x0 / SPAN, x1: x1 / SPAN, y0: y0 / SPAN, y1: y1 / SPAN }; };
const strands = (scale: 'medium' | 'small') => iconPieces('I29', SPAN, scale, 'one').find((piece) => piece.name === 'strands')!;

describe('I29\'s strands: the cut\'s form', () => {
  it('three thick wisps, pointed at both ends, more than one wave, the middle one the tallest; a sun they stand over and under', () => {
    expect(SMOKE.strands).toHaveLength(3);
    for (const strand of SMOKE.strands) expect(strand).toHaveLength(5);
    expect(SMOKE.thickShare).toBeGreaterThanOrEqual(0.09);
    expect(SMOKE.footShare).toBeLessThan(0.3);
    expect(SMOKE.endShare).toBeLessThan(0.3);
    expect(SMOKE.tipFrom).toBeGreaterThan(SMOKE.swellBy);
    expect(SMOKE.waves).toBeGreaterThan(1);
    const [left, middle, right] = SMOKE.strands;
    expect(middle[2]).toBeGreaterThan(left[2]); expect(middle[2]).toBeGreaterThan(right[2]);
    expect(left[0]).toBeLessThan(middle[0]); expect(middle[0]).toBeLessThan(right[0]);
    // The sun (rays and all) is smaller than the tallest wisp: the smoke is the icon's read.
    expect(SMOKE.sunShare).toBeLessThan(middle[2]);
  });

  it('no hook: a strand ends at its own top; the mesh is closed and inside the span at both scales', () => {
    const top = Math.max(...SMOKE.strands.map(([, y, tall]) => y + tall)), foot = Math.min(...SMOKE.strands.map(([, y]) => y)), tip = (SMOKE.thickShare * Math.max(SMOKE.endShare, SMOKE.footShare)) / 2;
    for (const scale of SCALES) {
      const mesh = strandsMesh(SPAN, scale), b = box(mesh.positions);
      expect(openEdges(mesh)).toBe(0);
      expect(b.y1).toBeLessThanOrEqual(top + tip + 1e-9); expect(b.y1).toBeGreaterThanOrEqual(top - 1e-9);
      expect(b.y0).toBeGreaterThanOrEqual(foot - tip - 1e-9); expect(b.y0).toBeGreaterThanOrEqual(-0.5); expect(b.y1).toBeLessThanOrEqual(0.5);
      expect(Math.max(Math.abs(b.x0), Math.abs(b.x1))).toBeLessThanOrEqual(0.5);
      expect(strands(scale).mesh.positions.length).toBe(mesh.positions.length);
    }
  });

  it('the same thickness at both scales: the small mesh is as wide as the medium', () => {
    const medium = box(strandsMesh(SPAN, 'medium').positions), small = box(strandsMesh(SPAN, 'small').positions);
    // To a fiftieth: the two scales cut the wave at other steps. `heft` (1.45 at the small scale) would be far outside it.
    expect(Math.abs((small.x1 - small.x0) / (medium.x1 - medium.x0) - 1)).toBeLessThan(0.02);
  });

  it('wears the bars\' frosted gloss at both scales, and still holds the light that climbs', () => {
    for (const scale of SCALES) {
      const dress = dressOf(strands(scale), scale) as { tube?: unknown; blur?: number; rim?: number; inner?: unknown };
      expect(dress.tube).toEqual(GLOSS.bar.tube);
      expect(dress.blur).toBe(GLOSS.bar.blur);
      expect(dress.rim).toBe(GLOSS.bar.rim);
      expect(dress.inner).toEqual({ own: SMOKE.climb.rgb });
    }
  });
});
