// The twilight's slower fall (src/world/sky/constants.ts AIR.twilightSlow; air.ts twilight, twilightLinger; the
// shader's skyTwilight). Found Dec 12, 2026 on the Desktop Now page: Clear went a dark navy within twenty minutes of
// sunset (the sky's top 18, 54, 137 at sunset, 0, 6, 47 at 8:50 PM, 0, 4, 26 at 9:00 PM), where the blue hour is a
// deep blue. One law for every kind (the lead's D1444 and D1468, Dec 13, 2026): the air's light falls by a slower
// fall from sunset down and goes out to the light's own law over the night kinds' hours. By day and by night it is
// the light it was, to the bit, and so it is at Snow's and Ice's own hour (the sun 1.78 under): the law begins with
// the sun AIR.twilightSlow.inDeg[0] under (2.1) and meets its own line at inDeg[1] (the lead's D1474 item 6 and D1494).
// No browser: the same calls setSky makes.
// Restated with the head of the one law. The first form's pins, a gain of 5 from the sun 1.8 under to 7 under
// (AIR.twilightLinger, gone): 1 at 1.78 under is now 1.92; the most, 5 at 7 under, is now 38.34 at 10 under (12.93
// at 7 under); the shader's line of the gain and four sines is now the law's two lines.
// Restated again with the head of the dusk law (D1494), which begins the law 2.1 under: 1.92 at 1.78 under is 1 again;
// 12.93 at 7 under is now 11.35; the slower fall alone holds from 8 under and no longer from sunset; the shader's
// two lines are three (lawAt, the depth the law is read at).
// Restated a third time with (A) of the lead's D1530 (the head is never under main from sunset on): the law is the
// greater of the slower law and the first form's (AIR.twilightWas, main 037f69a6's row), so "exactly 1 at inDeg[0]"
// (2.1 under) is now 1.039, the first form's there, and exactly 1 is pinned at the first form's own first height
// (1.8 under); the shader's last line "exp(-d * fall) * linger" is now "* max(linger, lawWas)" with the line of lawWas.
import { describe, expect, it } from 'vitest';
import { SKY } from '../src/world/sky/shaders';
import { AIR, DUSK } from '../src/world/sky/constants';
import { exposureOf, twilight, twilightLinger, twilightWas } from '../src/world/sky/air';

const RAD = Math.PI / 180, ROW = AIR.twilightSlow, WAS = AIR.twilightWas;
// The sun's height at the showcase's own hours (degrees) by day and by night: the 1 PM kinds, Blizzard and Cold, Hot,
// Rainbow, Thunderstorm and the two night kinds, Full moon, Stars, Northern lights. Snow's and Ice's hour is DAWN.
const OWN_HOURS = [73.68, 46.21, 37.62, 28.15, 11.91, 7.54, -13.46, -20.3, -26.38, -55.78];
const DAWN = -1.78;
// The law's most: where the slower fall ends (toDeg), over the light's own.
const MOST = Math.exp((AIR.twilightFall - ROW.fall) * Math.sin(-ROW.toDeg * RAD));

describe('the twilight falls by one slower law', () => {
  it('names a fall slower than the light\'s own, down to the dusk ground\'s own fall and out over the night kinds\' hours', () => {
    expect(ROW.fall).toBeGreaterThan(0);
    expect(ROW.fall).toBeLessThan(AIR.twilightFall);
    expect(ROW.toDeg).toBe(DUSK.fallDeg[0]);
    expect(ROW.outDeg[0]).toBe(DUSK.fallDeg[0]);
    expect(ROW.outDeg[1]).toBe(DUSK.fallDeg[1]);
    expect(ROW.outDeg[0]).toBeLessThanOrEqual(ROW.toDeg);
    expect(ROW.outDeg[1]).toBeLessThan(ROW.outDeg[0]);
    expect(ROW.outDeg[1]).toBeGreaterThan(-13.46);
  });

  it('is exactly 1 by day, at every picture\'s hour of the day and the night, so the fall there is the one it was', () => {
    for (const deg of [...OWN_HOURS, DAWN, WAS.inDeg[0], 90, 20, 0, ROW.outDeg[1], -18, -40]) {
      const y = Math.sin(deg * RAD);
      expect(twilightLinger(y), `${deg}`).toBe(1);
      expect(twilight(y), `${deg}`).toBe(Math.exp(Math.min(y, 0) * AIR.twilightFall));
    }
  });

  it('begins under the dusk\'s own first height and Snow\'s and Ice\'s hour, and meets its own line at inDeg[1]', () => {
    expect(ROW.inDeg[0]).toBeLessThanOrEqual(DUSK.riseDeg[0]);
    expect(ROW.inDeg[0]).toBeLessThan(DAWN);
    expect(ROW.inDeg[1]).toBeLessThan(ROW.inDeg[0]);
    expect(ROW.inDeg[1]).toBeGreaterThan(ROW.toDeg);
    expect(twilightLinger(Math.sin(DAWN * RAD))).toBe(1);
    expect(twilightLinger(Math.sin((ROW.inDeg[0] - 0.01) * RAD))).toBeGreaterThan(1);
    expect(twilight(Math.sin(ROW.inDeg[1] * RAD))).toBeCloseTo(Math.exp(Math.sin(ROW.inDeg[1] * RAD) * ROW.fall), 12);
    // On the way in it stands between the light's own law and the slower fall, and grows evenly.
    let last = 1;
    for (let deg = ROW.inDeg[0] - 0.1; deg > ROW.inDeg[1]; deg -= 0.1) {
      const y = Math.sin(deg * RAD), g = twilightLinger(y);
      expect(g).toBeGreaterThan(last);
      expect(twilight(y)).toBeLessThan(Math.exp(y * ROW.fall));
      last = g;
    }
  });

  it('is never under the first form\'s, and is the first form\'s where the slower law has not yet come in', () => {
    expect(WAS.inDeg[0]).toBeGreaterThan(ROW.inDeg[0]);
    expect(WAS.inDeg[0]).toBeLessThan(DAWN);
    expect(WAS.outDeg[1]).toBeGreaterThan(ROW.outDeg[1]);
    expect(twilightWas(Math.sin(WAS.inDeg[0] * RAD))).toBe(1);
    expect(twilightWas(Math.sin(WAS.inDeg[1] * RAD))).toBeCloseTo(WAS.gain, 12);
    expect(twilightWas(Math.sin(WAS.outDeg[1] * RAD))).toBe(1);
    for (let deg = 0; deg >= -18; deg -= 0.05) {
      const y = Math.sin(deg * RAD);
      expect(twilightLinger(y), `${deg}`).toBeGreaterThanOrEqual(twilightWas(y));
    }
    for (const deg of [-1.9, -2, ROW.inDeg[0]]) {
      const y = Math.sin(deg * RAD);
      expect(twilightWas(y), `${deg}`).toBeGreaterThan(1);
      expect(twilightLinger(y), `${deg}`).toBe(twilightWas(y));
    }
    expect(twilightLinger(Math.sin(ROW.inDeg[0] * RAD))).toBeCloseTo(1.039, 3);
  });

  it('stands at its most where the slower fall ends and the going out begins, and between 1 and the most everywhere', () => {
    expect(MOST).toBeCloseTo(38.3445, 3);
    expect(twilightLinger(Math.sin(ROW.toDeg * RAD))).toBeCloseTo(MOST, 9);
    expect(twilightLinger(Math.sin(-7 * RAD))).toBeCloseTo(11.352, 3);
    for (let deg = 0; deg >= -18; deg -= 0.1) {
      const g = twilightLinger(Math.sin(deg * RAD));
      expect(g).toBeGreaterThanOrEqual(1);
      expect(g).toBeLessThanOrEqual(MOST + 1e-9);
    }
  });

  it('falls by the slower fall alone from where the law has come in to where it ends', () => {
    for (let deg = ROW.inDeg[1]; deg >= ROW.toDeg; deg -= 0.5) {
      const y = Math.sin(deg * RAD);
      expect(twilight(y)).toBeCloseTo(Math.exp(y * ROW.fall), 12);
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

  it('the shader reads the same law: the same falls and nine sines', () => {
    const body = SKY.slice(SKY.indexOf('float skyTwilight(){'), SKY.indexOf('\n}', SKY.indexOf('float skyTwilight(){')) + 2);
    const num = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
    const sine = (deg: number) => num(Math.sin(-deg * RAD));
    expect(body).toContain('float d = -min(uSunDir.y, 0.0);');
    expect(body).toContain(`float gone = 1.0 - smoothstep(${sine(ROW.outDeg[0])}, ${sine(ROW.outDeg[1])}, d);`);
    expect(body).toContain(`float lawAt = d < ${sine(ROW.inDeg[1])} ? ${sine(ROW.inDeg[1])} * clamp((d - ${sine(ROW.inDeg[0])}) / ${num(Math.sin(-ROW.inDeg[1] * RAD) - Math.sin(-ROW.inDeg[0] * RAD))}, 0.0, 1.0) : min(d, ${sine(ROW.toDeg)});`);
    expect(body).toContain(`float linger = 1.0 + (exp(${num(AIR.twilightFall - ROW.fall)} * lawAt) - 1.0) * gone;`);
    expect(body).toContain(`float lawWas = 1.0 + ${num(WAS.gain - 1)} * smoothstep(${sine(WAS.inDeg[0])}, ${sine(WAS.inDeg[1])}, d) * (1.0 - smoothstep(${sine(WAS.outDeg[0])}, ${sine(WAS.outDeg[1])}, d));`);
    expect(body).toContain(`return exp(-d * ${num(AIR.twilightFall)}) * max(linger, lawWas);`);
  });
});
