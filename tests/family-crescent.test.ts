// I06, Clear Night (the lead's spread, rule 50: the unit `icons`, first the codes the night's kinds show most): the
// crescent as the picture has it, the family's own make and not a stand-in: one closed round body, one draw, with the
// moon's own light within (a moon is a light, D91).
import { describe, expect, it } from 'vitest';
import { makeOf, moonBody, moonShare } from '../src/world/family';
import { NIGHT_MOON } from '../src/world/family/crescent';
import { exposureOf } from '../src/world/sky/air';
import { moonMesh, openEdges, triangleCount, volume } from '../src/world/family/geometry';
import { ARRIVAL, BUDGET, BUILT_CODES, MOON } from '../src/world/family/settings';

const SPAN = 0.08;

describe('the family: I06, the crescent moon', () => {
  it('I06 is the family\'s own make: neither the stand-in nor one of the four codes the small icons take from the family', () => {
    expect(makeOf('I06')).toBe('moon');
    for (const code of MOON.codes) expect((BUILT_CODES as readonly string[]).includes(code)).toBe(false);
    for (const code of ['I37', 'I38', 'I39']) expect(makeOf(code)).toBe('today-night-moon');
  });
  it('the body is closed, turned outward, inside the outer circle and outside the hollow\'s, its hollow looking up and to the right', () => {
    for (const scale of ['medium', 'small'] as const) {
      const moon = moonMesh(SPAN, scale), R = SPAN * MOON.radiusShare, axis = (MOON.openDeg * Math.PI) / 180;
      const hx = Math.cos(axis) * R * MOON.inner.off, hy = Math.sin(axis) * R * MOON.inner.off;
      expect(openEdges(moon)).toBe(0);
      expect(volume(moon)).toBeGreaterThan(0);
      expect(triangleCount(moon)).toBeLessThanOrEqual(BUDGET[scale].triangles);
      let mx = 0, my = 0, deep = 0;
      for (let v = 0; v < moon.radius.length; v++) {
        const [x, y, z] = [moon.positions[v * 3], moon.positions[v * 3 + 1], moon.positions[v * 3 + 2]];
        expect(Math.hypot(x, y)).toBeLessThanOrEqual(R * (1 + 1e-6));
        expect(Math.hypot(x - hx, y - hy)).toBeGreaterThanOrEqual(R * MOON.inner.radius * (1 - 1e-6));
        expect(Math.hypot(moon.normals[v * 3], moon.normals[v * 3 + 1], moon.normals[v * 3 + 2])).toBeCloseTo(1, 5);
        expect(moon.radius[v]).toBeGreaterThan(0);
        mx += x; my += y; deep = Math.max(deep, Math.abs(z));
      }
      // The body's weight stands opposite the hollow: down and to the left.
      expect(mx).toBeLessThan(0); expect(my).toBeLessThan(0);
      expect(deep).toBeLessThanOrEqual(R * MOON.depthShare * (1 + 1e-6));
      expect(deep).toBeGreaterThan(R * MOON.depthShare * 0.9);
    }
  });
  it('the horns and the thickest place are the picture\'s: 54 degrees to each side of the hollow, 0.6 of the outer radius across', () => {
    const { radius, off } = MOON.inner;
    expect((Math.acos((1 + off * off - radius * radius) / (2 * off)) * 180) / Math.PI).toBeCloseTo(54, 0);
    expect(1 - (radius - off)).toBeCloseTo(0.61, 2);
  });
  it('the body is the family\'s small solid with the moon\'s own light, laid along the crescent, the same every time, and it names the arrival', () => {
    const a = moonBody(SPAN, 'medium'), b = moonBody(SPAN, 'medium'), R = SPAN * MOON.radiusShare;
    expect(a.dress.body).toBe('solid');
    // I06's own light (MOON.light) where it differs from the stand-in's, which I37 to I39 keep untouched: a warmer pearl, a brighter middle, and more of it toward dusk.
    expect(a.dress.inner).toEqual({ own: MOON.light.rgb });
    expect(NIGHT_MOON.light.rgb).toEqual([0.32, 0.312, 0.292]); expect(NIGHT_MOON.light.most).toBe(4);
    expect(MOON.light.rgb[0]).toBeGreaterThan(MOON.light.rgb[1]); expect(MOON.light.rgb[1]).toBeGreaterThan(MOON.light.rgb[2]);
    expect(a.most).toBe(MOON.light.most);
    expect(moonShare(-2, a.most)).toBeGreaterThan(moonShare(-2)); expect(moonShare(-2, a.most) * exposureOf(-2)).toBeLessThanOrEqual(exposureOf(NIGHT_MOON.light.fitSunDeg) + 1e-9);
    // The clear rim's inner line: the glass's tube, inside the outline by less than a quarter of the face's radius (a rim, not a second body).
    expect(a.dress.tube).toEqual({ ...MOON.tube }); expect(MOON.tube.inShare).toBeGreaterThan(0.05); expect(MOON.tube.inShare).toBeLessThan(0.25);
    expect(a.dress.fire).toBeUndefined();
    expect(a.dress.arrival).toEqual({ ...ARRIVAL });
    // The outline's line is I06's own and quieter than the stand-in's (the first drawing stood in a heavy white outline).
    expect(a.dress.rim).toBe(MOON.rim); expect(MOON.rim).toBeLessThan(NIGHT_MOON.rim);
    const lights = a.lights!(1);
    expect(lights).toHaveLength(NIGHT_MOON.light.bands);
    expect(lights).toEqual(b.lights!(1));
    for (const light of lights) {
      const far = Math.hypot(light.at[0], light.at[1]);
      expect(far).toBeLessThan(R); expect(far).toBeGreaterThan(R * (MOON.inner.radius - MOON.inner.off));
      expect(light.radiusM).toBeGreaterThan(0);
    }
    expect(a.lights!(0.5)[0].amount).toBeCloseTo(lights[0].amount / 2, 9);
    expect(Array.from(a.mesh.positions)).toEqual(Array.from(b.mesh.positions));
  });
});
