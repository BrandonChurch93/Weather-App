import { describe, expect, it } from 'vitest';
import { DECK } from '../src/world/sky/constants';
import { SKY } from '../src/world/sky/shaders';

const step = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const stepKm = DECK.bodyTallKm / DECK.bodySteps;
/** How much of a body stands at a height, with the body's top `belowKm` over it, as the shader reckons it. */
const inside = (belowKm: number) => Math.min(1, Math.max(0, belowKm / DECK.bodySoftKm));
/** The sun's light on a shaded face at `belowKm` under the body's own top, as a share of the light on a lit face. */
const shaded = (belowKm: number) => DECK.bodyEven * Math.exp(-DECK.bodyShutPerKm * Math.max(belowKm, 0));

describe('the bank as bodies with height (D261)', () => {
  it('reads the sight line at bodySteps heights through the bodies and takes the nearest first', () => {
    expect(SKY).toContain('float skyBodyTop(vec2 q, float w, float tear){');
    expect(SKY).toContain(`for (int i = 0; i < ${DECK.bodySteps}; i++) {`);
    expect(SKY).toContain('bodyCol += bodyClear * ai * ci;');
    expect(SKY).toContain('bodyClear *= 1.0 - ai;');
    expect(SKY).toContain('hideMass = 1.0 - bodyClear;');
    expect(SKY).toContain('seen = max(seen, hideMass);');
    expect(DECK.bodySteps).toBeGreaterThanOrEqual(4);
    expect(DECK.bodySteps).toBeLessThanOrEqual(8); // each step is two reads of the noise
  });

  it('keeps the bodies inside the layer', () => {
    expect(DECK.bodyTallKm).toBeGreaterThan(0);
    expect(DECK.baseKm + DECK.bodyTallKm).toBeLessThanOrEqual(DECK.topKm);
  });

  it('shows no step of height as a level bar and no veil where no body stands', () => {
    expect(inside(-stepKm / 2)).toBe(0); // under no body the lowest step is empty
    expect(inside(0)).toBe(0);
    expect(inside(DECK.bodySoftKm)).toBe(1);
    expect(DECK.bodySoftKm).toBeGreaterThanOrEqual(2 * stepKm); // a body's edge fades over two steps or more
    expect(SKY).toContain(`float di = clamp(below / ${DECK.bodySoftKm.toFixed(1)}`);
  });

  it('lights a face in the sun and leaves a deep core dark', () => {
    expect(shaded(0)).toBeCloseTo(DECK.bodyEven, 6);
    expect(shaded(1)).toBeLessThan(shaded(0) * 0.5);
    expect(shaded(DECK.bodyTallKm)).toBeLessThan(0.1);
    expect(DECK.bodyLit).toBeGreaterThan(0);
    expect(DECK.bodyUnder).toBeGreaterThan(0);
    expect(DECK.bodyGlow).toBeGreaterThan(0); // the open horizon's light reaches the shaded sides
    expect(SKY).toContain(' + uHorizonLight * ');
  });

  it('lights the bodies from the low sun\'s side: a face is in the sun where no body stands over it toward the sun', () => {
    expect(SKY).toContain('float skyBodyTopPlain(vec2 q, float w){');
    expect(SKY).toContain('float inSun = 1.0 - clamp(sunTop / ');
    expect(SKY).toContain(', 1.0, inSun)) + under * ');
    expect(DECK.bodyProbeKm).toBeGreaterThan(0);
    expect(DECK.bodyEven).toBeGreaterThan(0);
    expect(DECK.bodyEven).toBeLessThan(1); // a shaded face is darker than a lit one and not black
  });

  it('stands the bodies round the whole compass far out and none of them close over the eye', () => {
    expect(DECK.bodyRing).toBeGreaterThan(0);
    expect(DECK.bodyRing).toBeLessThanOrEqual(1);
    expect(step(DECK.bodyRingKm[0], DECK.bodyRingKm[1], DECK.bodyRingKm[0])).toBe(0);
    expect(step(DECK.bodyRingKm[0], DECK.bodyRingKm[1], DECK.bodyRingKm[1])).toBe(1);
    expect(step(DECK.bodyNearKm[0], DECK.bodyNearKm[1], DECK.thickWithinKm)).toBe(0); // none under the shower's own sheet
    expect(DECK.bodyNearKm[1]).toBeLessThan(DECK.bodyRingKm[1]);
    expect(DECK.bodyFarKm[0]).toBeGreaterThanOrEqual(DECK.bodyRingKm[1]); // they thin out past the ring, toward the far bands
    expect(DECK.bodyFarKm[1]).toBeGreaterThan(DECK.bodyFarKm[0]);
  });
});
