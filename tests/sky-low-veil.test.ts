// The low veil (D140): thin cloud and haze low toward the sun, past the front of the shower. It is a place in the
// world (a bearing from the sun, a range, a base and a top over the sea), so its place in a frame follows from the
// camera and the sun, and a kind without a break has none. It is thin: it adds light and hides little.
import { describe, expect, it } from 'vitest';
import { SKY, lowVeilOver } from '../src/world/sky/shaders';
import { AIR, DECK, LOW_VEIL } from '../src/world/sky/constants';
import { sunInStage } from '../src/world/light/bodies';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import showcase from '../config/showcase.json';

const DEG = 180 / Math.PI;
const earthKm = AIR.earthRadiusM / 1000;
// The angle over the horizon at which a height over the sea is seen at the bank's range.
const seenDeg = (km: number): number => Math.atan((km - (LOW_VEIL.rangeKm * LOW_VEIL.rangeKm) / (2 * earthKm)) / LOW_VEIL.rangeKm) * DEG;

describe('the low veil past the front', () => {
  it('lies under the base of the layer and where the direct sun reaches in under the edge of the field', () => {
    expect(LOW_VEIL.topKm + LOW_VEIL.topRagKm).toBeLessThan(DECK.baseKm);
    const kind = showcase.kinds.rainbow as { testTime: string; headingDeg: number };
    const sun = sunInStage(Date.parse(kind.testTime), SHOWCASE_PLACE, kind.headingDeg);
    // The ray of the sun through the top of the bank meets the base of the layer this much nearer the sun.
    const reachKm = DECK.fieldEdgeKm - (DECK.baseKm - LOW_VEIL.topKm) / Math.tan(sun.altitudeDeg / DEG);
    expect(LOW_VEIL.rangeKm).toBeGreaterThan(reachKm - 1);
  });

  it('shows its top 1.4 to 1.8 degrees over the horizon and its base on the horizon', () => {
    expect(seenDeg(LOW_VEIL.topKm)).toBeGreaterThan(1.4);
    expect(seenDeg(LOW_VEIL.topKm)).toBeLessThan(1.8);
    expect(seenDeg(LOW_VEIL.baseKm)).toBeLessThan(0.3);
  });

  it('stands left of the middle of the Showcase frame, brightest near iPad x 0.20 and gone by x 0.32', () => {
    const kind = showcase.kinds.rainbow as { testTime: string; headingDeg: number };
    const sun = sunInStage(Date.parse(kind.testTime), SHOWCASE_PLACE, kind.headingDeg);
    const sunRight = Math.atan2(sun.direction[0], -sun.direction[2]) * DEG; // degrees right of the heading
    const middle = sunRight + LOW_VEIL.fromSunDeg;
    const focal = 1433, width = 1194; // iPad, CSS px
    const at = (x: number): number => Math.atan(((x - 0.5) * width) / focal) * DEG;
    expect(Math.abs(at(0.2) - middle)).toBeLessThan(LOW_VEIL.coreDeg);
    expect(at(0.32) - middle).toBeGreaterThan(LOW_VEIL.coreDeg + LOW_VEIL.rightSoftDeg);
    expect(at(0.08) - middle).toBeGreaterThan(-LOW_VEIL.coreDeg - LOW_VEIL.leftFallDeg);
  });

  it('reaches iPad x 0.20 whole and leaves nothing at the left edge of iPhone worth a tenth', () => {
    const kind = showcase.kinds.rainbow as { testTime: string; headingDeg: number };
    const sun = sunInStage(Date.parse(kind.testTime), SHOWCASE_PLACE, kind.headingDeg);
    const middle = Math.atan2(sun.direction[0], -sun.direction[2]) * DEG + LOW_VEIL.fromSunDeg;
    const phone = Math.atan(((0.02 - 0.5) * 393) / 890) * DEG - middle; // degrees right of the middle of the veil
    const t = Math.min(1, Math.max(0, (LOW_VEIL.coreDeg + LOW_VEIL.rightSoftDeg - phone) / LOW_VEIL.rightSoftDeg));
    expect(t * t * (3 - 2 * t)).toBeLessThan(0.1);
  });

  it('adds: the sky behind is seen through it by exp(-depth) and the light it throws forward comes on top', () => {
    const sun = [3.39, 1.77, 0.6], sky = [0.05, 0.12, 0.3], mu = Math.cos(23 / DEG);
    const taken = 1 - Math.exp(-LOW_VEIL.depth);
    const clearAir = [1, 1, 1];
    const out = lowVeilOver(sky, sun, mu, taken, clearAir);
    const g = LOW_VEIL.forward, lobe = (0.0795775 * (1 - g * g)) / Math.pow(1 + g * g - 2 * g * mu, 1.5);
    expect(lobe).toBeGreaterThan(0.3);
    expect(lobe).toBeLessThan(0.4);
    for (let i = 0; i < 3; i++) {
      expect(out[i]).toBeCloseTo(sky[i]! * Math.exp(-LOW_VEIL.depth) + sun[i]! * lobe * taken, 12);
      expect(out[i]).toBeGreaterThan(sky[i]! * Math.exp(-LOW_VEIL.depth)); // never less than the sky seen through it
    }
    // A blue sky behind it keeps most of its blue; a veil with nothing in it changes nothing.
    expect(out[2]).toBeGreaterThan(0.6 * sky[2]!);
    expect(lowVeilOver(sky, sun, mu, 0, clearAir)).toEqual(sky);
    // With the low air before it, only the share of the sky that comes from behind the veil is touched.
    const hazed = lowVeilOver(sky, sun, mu, taken, [0.5, 0.4, 0.2]);
    for (let i = 0; i < 3; i++) expect(hazed[i]).toBeGreaterThan(sky[i]! * (1 - [0.5, 0.4, 0.2][i]! * taken) - 1e-12);
  });

  it('is lit by the one sun of the sky, stands only where the kind has a break, and is written as a sum', () => {
    const body = SKY.slice(SKY.indexOf('vec4 skyLow(vec3 d){'), SKY.indexOf('vec3 skyGlow('));
    expect(body).toContain('return vec4(skyBandSun() * lobe, (1.0 - exp(-');
    expect(body).toContain('* uBreakShape.z);');
    expect(SKY.split('uSunBand').length - 1).toBe(2);
    expect(SKY).toContain('return vec4((sky * (1.0 - far * low.a) + low.rgb * far * low.a + skyGlow(up) * (1.0 - uLowGlowHide.x * cloud.a * nearer) + (uLowSun.y > 0.0 ? skyLowSunColour(up) * (1.0 - ');
    expect(SKY).toContain(' * cloud.a) : vec3(0.0))) * foot + night, cloud.a);');
    expect(LOW_VEIL.depth).toBeLessThan(1);
  });

  it.todo('browser: iPad 01 at x 0.20, 28 to 5 px over the horizon, within 25 of the picture in each channel');
});
