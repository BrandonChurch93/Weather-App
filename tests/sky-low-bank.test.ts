// The low bank (D131): a body of low cloud past the front of the shower, in the direct sun that comes through the
// break. It is a place in the world (a bearing from the sun, a range, a base and a top over the sea), so its place in a
// frame follows from the camera and the sun, and a kind without a break has none.
import { describe, expect, it } from 'vitest';
import { SKY } from '../src/world/sky/shaders';
import { AIR, DECK, LOW_BANK } from '../src/world/sky/constants';
import { sunInStage } from '../src/world/light/bodies';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import showcase from '../config/showcase.json';

const DEG = 180 / Math.PI;
const earthKm = AIR.earthRadiusM / 1000;
// The angle over the horizon at which a height over the sea is seen at the bank's range.
const seenDeg = (km: number): number => Math.atan((km - (LOW_BANK.rangeKm * LOW_BANK.rangeKm) / (2 * earthKm)) / LOW_BANK.rangeKm) * DEG;

describe('the low bank past the front', () => {
  it('lies under the base of the layer and in the direct sun that reaches in under the edge of the field', () => {
    expect(LOW_BANK.topKm + LOW_BANK.topRagKm).toBeLessThan(DECK.baseKm);
    const kind = showcase.kinds.rainbow as { testTime: string; headingDeg: number };
    const sun = sunInStage(Date.parse(kind.testTime), SHOWCASE_PLACE, kind.headingDeg);
    // The ray of the sun through the top of the bank meets the base of the layer this much nearer the sun.
    const reachKm = DECK.fieldEdgeKm - (DECK.baseKm - LOW_BANK.topKm) / Math.tan(sun.altitudeDeg / DEG);
    expect(LOW_BANK.rangeKm).toBeGreaterThan(reachKm - 1);
  });

  it('shows its top 1.4 to 1.8 degrees over the horizon and its base on the horizon', () => {
    expect(seenDeg(LOW_BANK.topKm)).toBeGreaterThan(1.4);
    expect(seenDeg(LOW_BANK.topKm)).toBeLessThan(1.8);
    expect(seenDeg(LOW_BANK.baseKm)).toBeLessThan(0.3);
  });

  it('stands left of the middle of the Showcase frame, brightest near iPad x 0.20 and gone by x 0.32', () => {
    const kind = showcase.kinds.rainbow as { testTime: string; headingDeg: number };
    const sun = sunInStage(Date.parse(kind.testTime), SHOWCASE_PLACE, kind.headingDeg);
    const sunRight = Math.atan2(sun.direction[0], -sun.direction[2]) * DEG; // degrees right of the heading
    const middle = sunRight + LOW_BANK.fromSunDeg;
    const focal = 1433, width = 1194; // iPad, CSS px
    const at = (x: number): number => Math.atan(((x - 0.5) * width) / focal) * DEG;
    expect(Math.abs(at(0.2) - middle)).toBeLessThan(LOW_BANK.coreDeg);
    expect(at(0.32) - middle).toBeGreaterThan(LOW_BANK.coreDeg + LOW_BANK.rightSoftDeg);
    expect(at(0.08) - middle).toBeGreaterThan(-LOW_BANK.coreDeg - LOW_BANK.leftFallDeg);
  });

  it('is lit by the one sun of the sky and stands only where the kind has a break', () => {
    const body = SKY.slice(SKY.indexOf('vec4 skyLow(vec3 d){'), SKY.indexOf('vec3 skyBlend('));
    expect(body).toContain('skyBandSun() * (');
    expect(body).toContain('* uBreakShape.z);');
    expect(SKY.split('uSunBand').length - 1).toBe(2);
    // Sent through the low air of its range: the body cannot outshine what that air lets through.
    expect(SKY).toContain('return mix(sky, low.rgb, low.a * exp(-skyLowExt() * ');
    expect(LOW_BANK.lit).toBeLessThanOrEqual(1 / Math.PI);
  });

  it.todo('browser: iPad 01 at x 0.20, 28 to 5 px over the horizon, within 25 of the picture in each channel');
});
