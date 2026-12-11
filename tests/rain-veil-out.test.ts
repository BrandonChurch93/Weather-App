import { describe, expect, it } from 'vitest';
import { RAIN } from '../src/world/weather/settings';
import { rainUniforms, updateRainUniforms, updateRainWeather, veilByLevel, veilOut } from '../src/world/weather/setup';

// The kinds' sweep of Dec 11, 2026, 3:41 PM MT: Hurricane at the low level and under reduced motion showed its veil
// as one flat pale band from the spiral down over the week's row. A column the wind leans far out from under its
// cloud is taken by the drops kept, not against them (RAIN.veil.out).
const calm = { visibilityM: null, windFromDeg: 270, windMph: 9, headingDeg: 0 }, gale = { ...calm, windMph: 81 };
const veil = (level: 'high' | 'low', air: typeof calm, reducedMotion = false): { x: number; lean: number } => {
  const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000, layout: 'desktop', level });
  updateRainUniforms(u, air);
  updateRainWeather(u, undefined, { bars: 0, loopSeconds: 8, reducedMotion });
  return { x: u.uVeil.value.x, lean: u.uVeilLean.value.x };
};

describe('the veil of a column leaned out from under its cloud', () => {
  it('stands out by its lean: none of it under a breeze, all of it under the hurricane\'s wind', () => {
    expect(veilOut(0)).toBe(0);
    expect(veilOut(veil('high', calm).lean)).toBe(0);
    expect(veilOut(veil('high', gale).lean)).toBe(1);
    expect(veilOut(-veil('high', gale).lean)).toBe(1); // to either side
    const [from, to] = RAIN.veil.out;
    expect(to).toBeGreaterThan(from);
    let last = 0;
    for (let i = 0; i <= 20; i++) { const now = veilOut(from + ((to - from) * i) / 20); expect(now).toBeGreaterThanOrEqual(last); last = now; } // no step on the way
  });

  it('under a breeze keeps the rule of the level: thicker where drops are left out, and the same under reduced motion', () => {
    expect(veil('low', calm).x / veil('high', calm).x).toBeCloseTo(veilByLevel('low'), 12);
    expect(veil('low', calm, true).x).toBe(veil('low', calm).x);
    expect(veil('high', calm, true).x).toBe(veil('high', calm).x);
  });

  it('leaned far is never thicker than with every drop: by the share the level keeps, and by the share reduced motion keeps', () => {
    const whole = veil('high', gale).x;
    expect(whole).toBe(veil('high', calm).x); // with every drop the lean changes nothing
    expect(veil('low', gale).x / whole).toBeCloseTo(RAIN.levelCount.low, 12);
    expect(veil('high', gale, true).x / whole).toBeCloseTo(RAIN.reduced.countK, 12);
    expect(veil('low', gale, true).x / whole).toBeCloseTo(RAIN.levelCount.low * RAIN.reduced.countK, 12);
  });
});
