// D99: the one fitted setting AIR.lowSunAir also acts on the low sun's glow, the sunlight the haze throws on once,
// where that light is scattered low: in full under AIR.lowSunTopKm, none above. The move of the top of the frame
// and of the right columns (no more than 3 display values) is measured on stills, see out/looks/sky/rows.py.
import { describe, expect, it } from 'vitest';
import { AIR, DECK } from '../src/world/sky/constants';
import { lowSun, lowSunFactor, lowSunSeen, sunAfterAir, sunDirect } from '../src/world/sky/air';
import { SKY } from '../src/world/sky/shaders';

const HEIGHT_M = 1609;
const deg = Math.PI / 180;

describe('sky-low-sun: the reddening of the low sun and of its glow (D90, D99)', () => {
  it('works only under a low sun: all of it under lowSunDeg[0], none from lowSunDeg[1] up', () => {
    expect(lowSun(AIR.lowSunDeg[0] - 1)).toBe(1);
    expect(lowSun(AIR.lowSunDeg[1])).toBe(0);
    for (const alt of [AIR.lowSunDeg[1], 20, 45, 90]) {
      expect(lowSunFactor(alt, HEIGHT_M)).toEqual([1, 1, 1]);
      expect(sunDirect(alt, HEIGHT_M)).toEqual(sunAfterAir(alt, HEIGHT_M));
    }
  });

  it('takes more of the blue than of the red at the Showcase sun, and takes something of each', () => {
    const [r, g, b] = lowSunFactor(7.54, HEIGHT_M);
    expect(r).toBeLessThan(1);
    expect(g).toBeLessThan(r);
    expect(b).toBeLessThan(g);
    expect(b).toBeGreaterThan(0);
  });

  it('reaches all of the air light at the horizon and less and less of it the higher the eye looks', () => {
    const at = (elevation: number) => lowSunSeen(Math.sin(elevation * deg), HEIGHT_M, AIR.visibilityKm, DECK.curve);
    // With the haze in its shallow layer (D158) a little more of the horizon's light is scattered over lowSunTopKm.
    for (const v of at(0)) expect(v).toBeGreaterThan(0.65);
    let last = at(0);
    for (const elevation of [2, 5, 10, 18, 25, 29, 90]) {
      const now = at(elevation);
      for (let i = 0; i < 3; i++) {
        expect(now[i]).toBeLessThanOrEqual(last[i]! + 1e-9);
        expect(now[i]).toBeGreaterThanOrEqual(0);
      }
      last = now;
    }
    for (const v of at(90)) expect(v).toBeLessThan(0.5);
  });

  it('is one setting: the shader reads the extra low air in one place and bounds it by one height', () => {
    expect(SKY.split('vec3 skyLowSun(){').length).toBe(2);
    expect(SKY.split('vec3 skyLowSeen(float y){').length).toBe(2);
    // The loss is taken from the haze glow only, and the callers take a share of it: none is added anywhere else.
    expect(SKY.split('(1.0 - skyLowSun())').length).toBe(2);
    expect(AIR.lowSunTopKm).toBeLessThanOrEqual(DECK.baseKm);
  });

  it.todo('the top of the frame and the right columns move by no more than 3 display values (a browser case)');
});
