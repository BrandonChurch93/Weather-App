// The mark of a plate's tight image (WATER.plateTopShare; fault 107, way one; the lead, Dec 6, 5:32 and 6:19 AM
// MT): worked from the plate's own disc and top, with no read of the mirror's depth. By numbers alone, no drawing.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WATER } from '../src/world/water/settings';
import { BOW } from '../src/world/light/settings';
import { plateMark, type PlateDisc } from '../src/world/water/plateMark';

// A trial eye and plate, m: the eye's height over the water, the plate's middle before it, its radius and its top.
const EYE: readonly [number, number, number] = [0, 0.2, 1];
const PLATE: PlateDisc = [0, 0.4, 0.03, 0.006];
const STEPS = 400;
const NEAR = 12; // digits
// The share of the top's height from which a body on the plate has no image at all, at the most: a body stands on
// the plate's top or over it.
const NONE_FROM_MOST = 1.1;

/** The ray from the eye whose mirrored ray enters the plate's near wall `highM` over the water, `offM` to the side of the plate's middle. */
function rayTo(highM: number, offM: number, plate: PlateDisc = PLATE): [number, number, number] {
  const halfChord = Math.sqrt(Math.max(plate[2] * plate[2] - offM * offM, 0));
  // The mirrored ray is the eye's ray to the wall's image, as deep under the water as the wall stands over it.
  const to = [plate[0] + offM - EYE[0], -highM - EYE[1], plate[1] + halfChord - EYE[2]];
  const len = Math.hypot(to[0], to[1], to[2]);
  return [to[0] / len, to[1] / len, to[2] / len];
}

describe('the mark of a plate\'s tight image', () => {
  it('the wall\'s image is whole from the water to plateTopShare[0] of the plate\'s own top, and none from plateTopShare[1]', () => {
    const [whole, none] = WATER.plateTopShare;
    expect(plateMark(EYE, rayTo(0.0001, 0), PLATE)).toBeCloseTo(1, NEAR);
    expect(plateMark(EYE, rayTo(PLATE[3] * whole * 0.999, 0), PLATE)).toBeCloseTo(1, 6);
    expect(plateMark(EYE, rayTo(PLATE[3] * (whole + none) / 2, 0), PLATE)).toBeCloseTo(0.5, 2);
    expect(plateMark(EYE, rayTo(PLATE[3] * none * 1.001, 0), PLATE)).toBe(0);
    expect(plateMark(EYE, rayTo(PLATE[3] * 3, 0), PLATE)).toBe(0); // a body standing on the plate: the column's
  });
  it('it only falls with the height, with no step: no stairs at the image\'s edge', () => {
    let last = 1, most = 0;
    for (let i = 0; i <= STEPS; i += 1) {
      const now = plateMark(EYE, rayTo((PLATE[3] * 1.2 * i) / STEPS + 1e-6, 0), PLATE);
      expect(now).toBeLessThanOrEqual(last + 1e-9);
      most = Math.max(most, last - now); last = now;
    }
    expect(most).toBeLessThan(0.05);
    expect(last).toBe(0);
  });
  it('the bound is the plate\'s own: a plate half as tall has an image half as tall', () => {
    const low: PlateDisc = [PLATE[0], PLATE[1], PLATE[2], PLATE[3] / 2];
    expect(plateMark(EYE, rayTo(PLATE[3] * 0.7, 0), PLATE)).toBeCloseTo(1, NEAR);
    expect(plateMark(EYE, rayTo(PLATE[3] * 0.7, 0), low)).toBe(0);
    expect(plateMark(EYE, rayTo(PLATE[3] * 0.35, 0), low)).toBeCloseTo(1, NEAR);
  });
  it('no wider than the plate, soft over plateEdge of its radius; nothing for a place with no plate', () => {
    const high = PLATE[3] * 0.3;
    expect(plateMark(EYE, rayTo(high, PLATE[2] * 0.5), PLATE)).toBeCloseTo(1, NEAR);
    // Beside the disc: the ray passes it by more than the soft edge.
    const beside = rayTo(high, 0, [PLATE[0] + PLATE[2] * (1 + WATER.plateEdge) * 1.05, PLATE[1], PLATE[2], PLATE[3]]);
    expect(plateMark(EYE, beside, PLATE)).toBe(0);
    expect(plateMark(EYE, rayTo(high, 0), [PLATE[0], PLATE[1], 0, PLATE[3]])).toBe(0);
    expect(plateMark(EYE, rayTo(high, 0), [PLATE[0], PLATE[1], PLATE[2], 0])).toBe(0); // a plate that has not arrived
  });
  it('the named shares: whole to under the top, none by a little over it', () => {
    const [whole, none] = WATER.plateTopShare;
    expect(whole).toBeGreaterThan(0.5); expect(whole).toBeLessThan(1);
    expect(none).toBeGreaterThan(whole); expect(none).toBeLessThanOrEqual(NONE_FROM_MOST);
    expect(WATER.plateEdge).toBeGreaterThan(0); expect(WATER.plateEdge).toBeLessThan(0.2);
  });
  it('the water\'s shader works the same sums, with no read of the mirror\'s depth for the mark\'s own edge', () => {
    const src = readFileSync(new URL('../src/world/water/shaders.ts', import.meta.url), 'utf8');
    expect(src).toContain('float toWater = uCamPos.y / down * lev;');
    expect(src).toContain('float high = (first - toWater) * down / lev;');
    expect(src).toContain('* (1.0 - smoothstep(${f(WATER.plateTopShare[0])} * top, ${f(WATER.plateTopShare[1])} * top, high))');
    // Two reads of the mirror's depth in the sea: the bow's foot's, and one under a plate's width that takes a
    // THING drawn behind the plate out of its image (the tick by a plate; see settings, plateBehind). The mark's
    // own edge is still worked from the disc and the top: where nothing is drawn behind, the read changes nothing.
    expect(src.split('texture2D(uMirrorDepth').length - 1).toBe(2);
    expect(src).toContain('texture2D(uMirrorDepth, buv + mo)');
    // The depth is read in one place of the text, twice by a loop: half a texel of the mirror above and below, since the
    // colour (smooth) reaches that far past the depth (nearest); the thing is taken where either read sees it.
    expect(src).toContain('for(int k = -1; k < 2; k += 2){');
    expect(src).toContain('texture2D(uMirrorDepth, muv + mo + vec2(0.0, float(k) * ${f(WATER.plateBehind.half)} / float(textureSize(uMirror, 0).y))).r');
    expect(src).toContain('hit = max(hit, hk * step(${f(WATER.plateBehind.beforeBowM)}, (uCamPos.z + level.y * hk - uBowFoot.y) * sign(uCamPos.z - uBowFoot.y)));');
    expect(src).toContain('* (1.0 - smoothstep(${f(WATER.plateBehind.pastRadii[0])} * rad, ${f(WATER.plateBehind.pastRadii[1])} * rad, hit - mid - halfChord)));');
    expect(WATER.plateBehind.half).toBe(0.5); // the smooth read's reach past the nearest read's, no more
    // A thing stands on the eye's side of the bow's plane: the bow's own depth-only mark and the cleared depth do not count.
    expect(WATER.plateBehind.beforeBowM).toBeGreaterThan(0);
    expect(WATER.plateBehind.beforeBowM).toBeLessThan(BOW.planeBehindM);
    expect(WATER.plateBehind.pastRadii[0]).toBeGreaterThan(0); // a plate's own far wall is never past itself
    expect(WATER.plateBehind.pastRadii[1]).toBeGreaterThan(WATER.plateBehind.pastRadii[0]);
    expect(src).not.toContain('plate = min(plate,');
  });
});
