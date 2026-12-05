import { describe, expect, it } from 'vitest';
import { DECK, FAR_AIR } from '../src/world/sky/constants';
import { SKY } from '../src/world/sky/shaders';

const deg = Math.PI / 180;
/** The forward peak of the throw (a Henyey-Greenstein lobe) at an angle from the sun, degrees. */
const peak = (angle: number): number => {
  const g = DECK.throwForward;
  return (0.0795775 * (1 - g * g)) / Math.pow(1 + g * g - 2 * g * Math.cos(angle * deg), 1.5);
};
/** What a depth of cloud on the sight line lets through and throws on. */
const through = (deep: number): number => deep * Math.exp(-deep);

describe('the low sun thrown forward through the cloud of the bank (D108)', () => {
  it('names one setting for the width of the peak and one for its strength', () => {
    expect(DECK.throwForward).toBeGreaterThan(0);
    expect(DECK.throwForward).toBeLessThan(1);
    expect(DECK.throwGain).toBeGreaterThan(0);
  });

  it('is strong within 40 degrees of the sun and little at the right or overhead', () => {
    expect(peak(40)).toBeGreaterThan(0.35 * peak(7));
    expect(peak(90)).toBeLessThan(0.2 * peak(7));
    expect(peak(120)).toBeLessThan(0.1 * peak(7));
  });

  it('is brightest where the cloud is thin to middling and falls where a body is thick', () => {
    expect(through(1)).toBeGreaterThan(through(0.3));
    expect(through(1)).toBeGreaterThan(through(2));
    expect(through(4)).toBeLessThan(0.25 * through(1));
  });

  it('is one term of the shader, held to the bank and shut by the thick cloud of the shower', () => {
    expect(SKY.match(/vec3 through = sunOn \* /g)?.length).toBe(1);
    const line = SKY.split('\n').find((l) => l.includes('vec3 through = sunOn * ')) ?? '';
    expect(line).toContain('deep * exp(-deep)');
    expect(line).toContain('* w *');
    expect(line).toContain('(1.0 - thick)');
  });
});

describe('the bank to the horizon and the low sun under the edge of the layer', () => {
  it('closes the gaps of the bank over a named run of the sight line', () => {
    expect(DECK.runCloseKm).toBeGreaterThan(DECK.topKm - DECK.baseKm);
    expect(SKY).toContain('float runShare = w * ');
  });

  it('lets the low sun in under the edge by the base over the tangent of its height, and only toward the sun', () => {
    const under = DECK.baseKm / Math.tan(7.54 * deg);
    expect(under).toBeGreaterThan(10);
    expect(under).toBeLessThan(DECK.fieldEdgeKm);
    expect(SKY).toContain('float litFrom = reach / max(gainOn, reach / ');
  });

  it.todo('browser: the low left strip of Desktop 01 holds a spread within a half of the picture');
});

describe('the sky behind shown through the thin cloud of the bank (D119)', () => {
  // What the sky behind loses on the way through: the depth along the sight line less the share the drops throw forward.
  const seen = (cloud: number, slant: number): number => 1 - Math.exp(-cloud * slant * (1 - DECK.dropAsymmetry));

  it('lets most of the sky through a thin band overhead and little through a body on a low sight line', () => {
    expect(seen(DECK.bandDensity * DECK.depth, 1)).toBeLessThan(0.3);
    expect(seen(DECK.massDepth, DECK.slantCap)).toBeGreaterThan(0.9);
  });

  it('is one term of the shader, held to the bank and shut in the thick cloud of the shower', () => {
    expect(SKY).toContain('float seen = mix(all, 1.0 - exp(-deep), w * (1.0 - thick));');
    expect(SKY).toContain('/ max(seen, 1e-4)');
    expect(SKY).toContain('float hide = seen * smoothstep(');
  });

  it('stands on the base of METHOD part 4 and the visibility of the kind, neither moved by a trial of piece 9', () => {
    expect(DECK.baseKm).toBe(1.5);
    expect(DECK.topKm).toBe(4);
    expect(FAR_AIR.clearKm.rainbow).toBe(70);
  });

  it.todo('browser: the lit body low at the left of iPad 01 (x 0.20) stands within 15 of the picture');
});
