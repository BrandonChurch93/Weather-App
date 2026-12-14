// The twilight's linger (src/world/sky/constants.ts AIR.twilightLinger; air.ts twilight, twilightLinger; the shader's
// skyTwilight). Found Dec 12, 2026 on the Desktop Now page: Clear went a dark navy within twenty minutes of sunset
// (the sky's top 18, 54, 137 at sunset, 0, 6, 47 at 8:50 PM, 0, 4, 26 at 9:00 PM), where the blue hour is a deep
// blue. A first form: the air's light is shown by a gain in the blue hour alone. By day, at every picture's hour and
// by night it is the light it was, to the bit. No browser: the same calls setSky makes.
import { describe, expect, it } from 'vitest';
import { SKY } from '../src/world/sky/shaders';
import { AIR, DUSK } from '../src/world/sky/constants';
import { exposureOf, twilight, twilightLinger } from '../src/world/sky/air';

const RAD = Math.PI / 180, ROW = AIR.twilightLinger;
// The sun's height at the showcase's own hours (degrees), by day, at dusk and by night: the 1 PM kinds, Blizzard and
// Cold, Hot, Rainbow, Snow and Ice, Thunderstorm and the two night kinds, Full moon, Stars, Northern lights.
const OWN_HOURS = [73.68, 46.21, 37.62, 28.15, 11.91, 7.54, -1.78, -13.46, -20.3, -26.38, -55.78];

describe('the twilight lingers in the blue hour', () => {
  it('names a gain over 1 that comes in from the dusk\'s first height and is out over the night kinds\' hours', () => {
    expect(ROW.gain).toBeGreaterThan(1);
    expect(ROW.inDeg[0]).toBe(DUSK.riseDeg[0]);
    expect(ROW.inDeg[0]).toBeLessThan(-1.78);
    expect(ROW.inDeg[1]).toBeLessThan(ROW.inDeg[0]);
    expect(ROW.outDeg[0]).toBeLessThanOrEqual(ROW.inDeg[1]);
    expect(ROW.outDeg[1]).toBeLessThan(ROW.outDeg[0]);
    expect(ROW.outDeg[1]).toBeGreaterThan(-13.46);
  });

  it('is exactly 1 by day, at every picture\'s hour and by night, so the fall there is the one it was', () => {
    for (const deg of [...OWN_HOURS, 90, 20, 0, ROW.inDeg[0], ROW.outDeg[1], -18, -40]) {
      const y = Math.sin(deg * RAD);
      expect(twilightLinger(y), `${deg}`).toBe(1);
      expect(twilight(y), `${deg}`).toBe(Math.exp(Math.min(y, 0) * AIR.twilightFall));
    }
  });

  it('stands at its gain where the coming in ends and the going out begins, and between 1 and the gain everywhere', () => {
    expect(twilightLinger(Math.sin(ROW.inDeg[1] * RAD))).toBeCloseTo(ROW.gain, 9);
    for (let deg = 0; deg >= -18; deg -= 0.1) {
      const g = twilightLinger(Math.sin(deg * RAD));
      expect(g).toBeGreaterThanOrEqual(1);
      expect(g).toBeLessThanOrEqual(ROW.gain + 1e-12);
    }
  });

  it('the air\'s light never rises as the sun goes down, before the exposure and after it', () => {
    let last = Infinity, shown = Infinity;
    for (let deg = 0; deg >= -18; deg -= 0.05) {
      const y = Math.sin(deg * RAD), tw = twilight(y);
      expect(tw).toBeLessThanOrEqual(last);
      expect(tw * exposureOf(deg)).toBeLessThanOrEqual(shown);
      last = tw; shown = tw * exposureOf(deg);
    }
  });

  it('the shader reads the same law: the same fall, gain and four sines', () => {
    const body = SKY.slice(SKY.indexOf('float skyTwilight(){'), SKY.indexOf('}', SKY.indexOf('float skyTwilight(){')) + 1);
    const num = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
    const sines = [ROW.inDeg[0], ROW.inDeg[1], ROW.outDeg[0], ROW.outDeg[1]].map((deg) => num(Math.sin(-deg * RAD)));
    expect(body).toContain('float d = -min(uSunDir.y, 0.0);');
    expect(body).toContain(`float linger = 1.0 + ${num(ROW.gain - 1)} * smoothstep(${sines[0]}, ${sines[1]}, d) * (1.0 - smoothstep(${sines[2]}, ${sines[3]}, d));`);
    // The air's hold (AIR_HELD, tests/sky-air-held.test.ts) multiplies the same law: 1.0 in a kind with no row.
    expect(body).toContain(`return exp(-d * ${num(AIR.twilightFall)}) * linger * uAirHeld;`);
  });
});
