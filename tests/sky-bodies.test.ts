import { describe, expect, it } from 'vitest';
import { DECK } from '../src/world/sky/constants';
import { SKY } from '../src/world/sky/shaders';
import { breakOf } from '../src/world/sky/air';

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
    expect(SKY).toContain('float skyBodyTop(vec2 q, float w, float t){');
    expect(SKY).toContain(`for (int i = 0; i < ${DECK.bodySteps}; i++) {`);
    expect(SKY).toContain('bodyCol += bodyClear * ai * ci;');
    expect(SKY).toContain('bodyClear *= 1.0 - ai;');
    expect(SKY).toContain('hideMass = mix(hideMass, 1.0 - bodyClear, bodies);');
    expect(SKY).toContain('seen = max(seen, hideMass * bodies);');
    expect(DECK.bodySteps).toBeGreaterThanOrEqual(4);
    expect(DECK.bodySteps).toBeLessThanOrEqual(12); // each step is one read of the noise
    // The steps are laid along the part of the sight line that is both in the bodies' layer and where bodies
    // stand, so a low sight line is not read at heights kilometres apart on the ground.
    expect(SKY).toContain('float k0 = max(1.0, ');
    expect(SKY).toContain('if (bodies > 0.0 && k1 > k0) {');
    expect(SKY).toContain('float k = k0 + dk * (float(i) + 0.5);');
    expect(SKY).toContain('float at = dist * k;');
    // The longest stretch on the ground is from bodyNearKm[0] to bodyFarKm[1]: a step of it is short beside a body.
    expect((DECK.bodyFarKm[1] - DECK.bodyNearKm[0]) / DECK.bodySteps).toBeLessThanOrEqual(1.6);
  });

  it('keeps the bodies inside the layer', () => {
    expect(DECK.bodyTallKm).toBeGreaterThan(0);
    expect(DECK.baseKm + DECK.bodyTallKm).toBeLessThanOrEqual(DECK.topKm);
  });

  it('shows no step of height as a level bar and no veil where no body stands', () => {
    expect(inside(-stepKm / 2)).toBe(0); // under no body the lowest step is empty
    expect(inside(0)).toBe(0);
    expect(inside(DECK.bodySoftKm)).toBe(1);
    expect(DECK.bodySoftKm).toBeGreaterThanOrEqual(1.4 * stepKm); // a body's edge fades over well more than one step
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
    expect(SKY).toContain('float seeLit = 0.5 - 0.5 * toSunCos;');
    expect(SKY).toContain('float face = inSun * max(seeLit, exp(-max(below + hKm, 0.0) / ');
    expect(SKY).toContain(', 1.0, face)) + under * ');
    expect(DECK.bodyRimKm).toBeGreaterThan(0);
    expect(DECK.bodyProbeKm).toBeGreaterThan(0);
    expect(DECK.bodyEven).toBeGreaterThan(0);
    expect(DECK.bodyEven).toBeLessThan(1); // a shaded face is darker than a lit one and not black
  });

  it('stands the bodies far out on the sun\'s side and none of them close over the eye', () => {
    expect(DECK.bodyRing).toBeGreaterThan(0);
    expect(DECK.bodyRing).toBeLessThanOrEqual(1);
    expect(step(DECK.bodyRingKm[0], DECK.bodyRingKm[1], DECK.bodyRingKm[0])).toBe(0);
    expect(step(DECK.bodyRingKm[0], DECK.bodyRingKm[1], DECK.bodyRingKm[1])).toBe(1);
    expect(step(DECK.bodyNearKm[0], DECK.bodyNearKm[1], DECK.thickWithinKm)).toBe(0); // none under the shower's own sheet
    expect(DECK.bodyNearKm[1]).toBeLessThan(DECK.bodyRingKm[1]);
    expect(DECK.bodyFarKm[0]).toBeGreaterThan(DECK.bodyNearKm[0]); // they thin out toward the far bands
    expect(DECK.bodyFarKm[1]).toBeGreaterThan(DECK.bodyNearKm[1]);
    // Near and far are measured on the sight line's own way to the layer's base, the same for every step of height,
    // so no step is cut alone and shows as a level sheet.
    expect(SKY).toContain(`, at) * (1.0 - smoothstep(${DECK.bodyFarKm[0].toFixed(1)}, ${DECK.bodyFarKm[1].toFixed(1)}, at));`);
    expect(DECK.bodyFarKm[1]).toBeGreaterThan(DECK.bodyFarKm[0]);
  });

  it('lets the cover fall away from the sun\'s bearing to none', () => {
    expect(DECK.bodySunCos[0]).toBeLessThan(DECK.bodySunCos[1]);
    expect(step(DECK.bodySunCos[0], DECK.bodySunCos[1], 1)).toBe(1); // the whole cover toward the sun
    expect(step(DECK.bodySunCos[0], DECK.bodySunCos[1], 0)).toBe(0); // none square to it or behind
    expect(SKY).toContain(' * sunSide;');
    expect(DECK.bodyCover).toBeGreaterThan(0);
    expect(DECK.bodyCover).toBeLessThanOrEqual(DECK.massCoverCap); // fewer than the flat masses were
    expect(Math.min(DECK.bodyAcrossKm, DECK.bodyAlongKm) / 4).toBeGreaterThanOrEqual(3); // the largest features 3 km or more
  });

  it('reads what stands toward the sun and the fine tearing once, not at every step', () => {
    expect(SKY).toContain('float sunTopAll = ');
    expect(SKY).toContain('float sunTop = sunTopAll - hKm;');
    expect(SKY).toContain('float tear = mix(0.5, texture(uNoise, ');
    const loop = SKY.slice(SKY.indexOf(`for (int i = 0; i < ${DECK.bodySteps}; i++) {`), SKY.indexOf('hideMass = mix(hideMass, 1.0 - bodyClear, bodies);'));
    expect(loop.split('skyBodyTop(').length - 1).toBe(1); // one read of the noise a step
    expect(loop).not.toContain('texture(');
  });

  it('gathers the cloud into the bodies: the bands between are thin and the sky shows in the gaps', () => {
    expect(DECK.bodyGap).toBeGreaterThan(0);
    expect(DECK.bodyGap).toBeLessThan(1); // thin, not gone
    expect(SKY).toContain(' * bodies * sunSide * (1.0 - thick);');
    expect(SKY).toContain('dens *= gap;');
  });

  it('leaves the air before a body toward the sun in that body\'s shade', () => {
    expect(DECK.bodyShadeAir).toBeGreaterThan(0);
    expect(DECK.bodyShadeAir).toBeLessThanOrEqual(1);
    expect(SKY).toContain(' * hideMass * bodies * sunSide);');
    expect(DECK.bodySky).toBeGreaterThan(0); // the open sky lights the shaded sides, so they stand plum and not brown
  });

  it('dims what lies under and behind the deep mass, in the kind with the bodies only', () => {
    expect(DECK.bodyMassShade).toBeGreaterThan(0);
    expect(DECK.bodyMassShade).toBeLessThan(1);
    // On the sun's side the flat mass is read as its mean cover: its pattern drew level edges across the low sky.
    expect(SKY).toContain('float gathered = bodies * sunSide;');
    expect(SKY).toContain('float flatMass = mix(mass, meanMass, gathered);');
    expect(SKY).toContain('- bodies * log(max(bodyClear, 1e-4))');
    expect(SKY).not.toContain('float deep = (mass * ');
    expect(SKY).toContain('colBand * hideBand * (1.0 - hideMass) * bandShade + through * bandShade)');
  });

  it('stands the bodies only in a kind whose break is authored and leaves every other kind its flat masses', () => {
    expect(SKY).toContain('float bodies = uBreakShape.z;');
    expect(SKY).toContain('if (bodies > 0.0 && k1 > k0) {');
    expect(SKY).toContain('colMass = mix(colMass, bodyCol / max(1.0 - bodyClear, 1e-4), bodies);');
    expect(breakOf('sunny', [0.6, 0.2, 0.77]).shape[2]).toBe(0);
    expect(breakOf('cloudy', [0.6, 0.2, 0.77]).shape[2]).toBe(0);
    expect(breakOf('rainbow', [0.6, 0.2, 0.77]).shape[2]).toBe(1);
  });
});
