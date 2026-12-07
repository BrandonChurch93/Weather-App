// I07, Stars (the lead's spread, rule 50: the unit `icons`, first the codes the night's kinds show most): five stars of
// clear glass as one closed body, one draw, the family's own make and not a stand-in, lit by light() alone.
import { describe, expect, it } from 'vitest';
import { makeOf, starsBody } from '../src/world/family';
import { openEdges, starMesh, starsMesh, triangleCount, volume } from '../src/world/family/geometry';
import { GLASS } from '../src/world/glass/settings';
import { ARRIVAL, BUDGET, BUILT_CODES, STARS } from '../src/world/family/settings';

const SPAN = 0.08;

describe('the family: I07, the stars', () => {
  it('I07 is the family\'s own make: neither a stand-in nor one of the four codes the small icons take from the family', () => {
    expect(makeOf('I07')).toBe('stars');
    for (const code of STARS.codes) expect((BUILT_CODES as readonly string[]).includes(code)).toBe(false);
  });
  it('a star is closed, turned outward, eight round points about its middle: up, down and the sides long, the diagonals short', () => {
    for (const scale of ['medium', 'small'] as const) {
      const star = starMesh(SPAN, scale);
      expect(openEdges(star)).toBe(0);
      expect(volume(star)).toBeGreaterThan(0);
      let up = 0, down = 0, right = 0, left = 0, deep = 0;
      for (let v = 0; v < star.radius.length; v++) {
        const [x, y, z] = [star.positions[v * 3], star.positions[v * 3 + 1], star.positions[v * 3 + 2]];
        up = Math.max(up, y); down = Math.min(down, y); right = Math.max(right, x); left = Math.min(left, x); deep = Math.max(deep, Math.abs(z));
        expect(Math.hypot(star.normals[v * 3], star.normals[v * 3 + 1], star.normals[v * 3 + 2])).toBeCloseTo(1, 5);
      }
      expect(up).toBeCloseTo(SPAN * STARS.up, 7); expect(down).toBeCloseTo(-SPAN * STARS.down, 7);
      expect(right).toBeCloseTo(SPAN * STARS.side, 7); expect(left).toBeCloseTo(-SPAN * STARS.side, 7);
      // A long point is `wide` to each side of its line at its root and `deep` of that deep; a short one is narrower and shorter.
      expect(deep).toBeLessThanOrEqual(SPAN * STARS.wide * STARS.deep * (1 + 1e-6)); expect(deep).toBeGreaterThan(SPAN * STARS.wide * STARS.deep * 0.95); // the small size's five corners a ring miss the deepest place by a little
      expect(STARS.diagonal).toBeLessThan(STARS.side); expect(STARS.wideDiagonal).toBeLessThan(STARS.wide); expect(STARS.deep).toBeLessThan(1);
      // Each of the eight points is closed by itself and turned outward.
      const each = triangleCount(star) / 8;
      for (let k = 0; k < 8; k++) expect(volume({ ...star, indices: star.indices.slice(k * each * 3, (k + 1) * each * 3) })).toBeGreaterThan(0);
    }
  });
  it('the five are one mesh inside the table\'s budget at each size, one draw, and stand inside the icon\'s span but for a point\'s tip', () => {
    for (const scale of ['medium', 'small'] as const) {
      const five = starsMesh(SPAN, scale);
      expect(triangleCount(five)).toBe(STARS.at.length * triangleCount(starMesh(SPAN, scale)));
      expect(triangleCount(five)).toBeLessThanOrEqual(BUDGET[scale].triangles);
      expect(openEdges(five)).toBe(0);
      for (let v = 0; v < five.radius.length; v++) { expect(Math.abs(five.positions[v * 3])).toBeLessThan(SPAN * 0.53); expect(Math.abs(five.positions[v * 3 + 1])).toBeLessThan(SPAN * 0.5); }
    }
    expect(STARS.at).toHaveLength(5);
  });
  it('the body is the family\'s clear small solid with no fire and no tint, and it names the arrival', () => {
    const body = starsBody(SPAN, 'medium');
    expect(body.dress.body).toBe('solid');
    expect(body.dress.fire).toBeUndefined();
    expect(body.dress.arrival).toEqual({ ...ARRIVAL });
  });
  it('each star carries one point of light in its middle: the glass\'s own light within, white with a faint blue cast, small beside the star', () => {
    for (const scale of ['medium', 'small'] as const) {
      const body = starsBody(SPAN, scale), lights = body.lights!(1);
      expect(lights).toHaveLength(STARS.at.length);
      expect(lights.length).toBeLessThanOrEqual(GLASS.innerMost);
      lights.forEach((light, i) => {
        expect(light.at).toEqual([STARS.at[i][0] * SPAN, STARS.at[i][1] * SPAN, STARS.at[i][2] * SPAN]);
        expect(light.along).toBeUndefined();
        // The white core is about a tenth of the star's short width (twice `side`): the bell's soft radius stays under that tenth.
        expect(light.radiusM).toBeLessThanOrEqual(2 * STARS.side * SPAN * 0.1);
        expect(light.radiusM).toBeGreaterThan(0);
        expect(light.amount).toBe(STARS.point.amount);
      });
      expect(body.lights!(0.5)[0].amount).toBeCloseTo(STARS.point.amount / 2, 12);
      // The point is as bright at dusk as at night (the picture's is): it tells its own most; and the stars' glass keeps a thinner cover at the outline than the small bodies' (their points are thin).
      expect(body.most).toBe(STARS.point.most);
      expect(body.dress.edgeCoverPx).toBe(STARS.edgeCoverPx); expect(body.dress.sheen).toBe(STARS.sheen);
      // A long point reads as a body: its root at least a third of the star's short half width across (at a fifth it was a hairline of dashes).
      expect(2 * STARS.wide).toBeGreaterThan(STARS.side / 3); expect(STARS.wideDiagonal).toBeLessThan(STARS.wide);
      const [r, g, b] = body.dress.inner!.own!;
      expect(b).toBeGreaterThan(g); expect(g).toBeGreaterThan(r); expect(b / r).toBeLessThan(1.35);
    }
  });
});
