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
    const top = Math.max(...SMOKE.strands.map(([, y, tall]) => y + tall)), foot = Math.min(...SMOKE.strands.map(([, y]) => y));
    for (const scale of SCALES) {
      const mesh = strandsMesh(SPAN, scale), b = box(mesh.positions), tip = ((scale === 'small' ? SMOKE.small.thickShare : SMOKE.thickShare) * Math.max(SMOKE.endShare, SMOKE.footShare)) / 2;
      expect(openEdges(mesh)).toBe(0);
      expect(b.y1).toBeLessThanOrEqual(top + tip + 1e-9); expect(b.y1).toBeGreaterThanOrEqual(top - 1e-9);
      expect(b.y0).toBeGreaterThanOrEqual(foot - tip - 1e-9); expect(b.y0).toBeGreaterThanOrEqual(-0.5); expect(b.y1).toBeLessThanOrEqual(0.5);
      expect(Math.max(Math.abs(b.x0), Math.abs(b.x1))).toBeLessThanOrEqual(0.5);
      expect(strands(scale).mesh.positions.length).toBe(mesh.positions.length);
    }
  });

  // AT ROW SIZE (the lead's order of Dec 12, 2026, 2:37 PM MT, item d: "the wisps striped at row size"): the small scale's wisp is a little thicker than the medium's and of one wave, never `heft`'s 1.45.
  it('at the small scale a wisp is a little thicker and of one wave; the three stay inside the span', () => {
    const medium = box(strandsMesh(SPAN, 'medium').positions), small = box(strandsMesh(SPAN, 'small').positions);
    expect(SMOKE.small.thickShare).toBeGreaterThan(SMOKE.thickShare); expect(SMOKE.small.thickShare / SMOKE.thickShare).toBeLessThanOrEqual(1.35);
    expect(SMOKE.small.waves).toBe(1);
    // All three lean one way there (with the middle wisp against its neighbours the three of one wave met as a letter M): a clear gap between neighbours at every height both have.
    expect(SMOKE.small.oneLean).toBe(true);
    for (let n = 0; n + 1 < SMOKE.strands.length; n++) expect(SMOKE.strands[n + 1][0] - SMOKE.strands[n][0] - SMOKE.small.thickShare).toBeGreaterThan(0.03);
    // Wider by the thicker wisp alone, to a fiftieth of the medium's width (the two scales cut the wave at other steps).
    expect(Math.abs((small.x1 - small.x0) - (medium.x1 - medium.x0) - (SMOKE.small.thickShare - SMOKE.thickShare))).toBeLessThan(0.02 * (medium.x1 - medium.x0));
    expect(Math.max(Math.abs(small.x0), Math.abs(small.x1))).toBeLessThanOrEqual(0.5);
  });

  it('wears the bars\' frosted gloss at the medium scale; at the small scale a plain pale body with no rim line and no gloss band; both hold the light that climbs', () => {
    const medium = dressOf(strands('medium'), 'medium') as { tube?: unknown; blur?: number; rim?: number; inner?: unknown };
    expect(medium.tube).toEqual(GLOSS.bar.tube);
    expect(medium.blur).toBe(GLOSS.bar.blur);
    expect(medium.rim).toBe(GLOSS.bar.rim);
    expect(medium.inner).toEqual({ own: SMOKE.climb.rgb });
    const small = dressOf(strands('small'), 'small') as { tube?: unknown; blur?: number; rim?: number; sheen?: number; inner?: unknown };
    expect(small.tube).toBeUndefined();
    expect(small.sheen).toBeUndefined();
    expect([small.rim, small.blur]).toEqual([SMOKE.small.rim, SMOKE.small.blur]);
    expect([SMOKE.small.rim, SMOKE.small.blur, SMOKE.small.cover]).toEqual([0, 1, 1]);
    expect(strands('small').milk!.cover).toBe(1);
    expect(strands('small').milk!.cover).toBeGreaterThan(strands('medium').milk!.cover);
    expect(small.inner).toEqual({ own: SMOKE.climb.rgb });
  });
});
