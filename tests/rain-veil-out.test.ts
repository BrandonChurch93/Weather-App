import { describe, expect, it } from 'vitest';
import { RAIN } from '../src/world/weather/settings';
import { VEIL_FRAG } from '../src/world/weather/shaders';
import { rainUniforms, updateRainUniforms, updateRainWeather, veilByLevel, veilOut } from '../src/world/weather/setup';

// The kinds' sweep of Dec 11, 2026, 3:41 PM MT: Hurricane at the low level and under reduced motion showed its veil
// as one flat pale band from the spiral down over the week's row. A column the wind leans far out from under its
// cloud is taken by the drops kept, not against them (RAIN.veil.out).
// D659 (Dec 12, 2026, 6:16 PM MT): a fall blown whole stands upright (RAIN.blown.leanMph), so the wind that leans a column far
// here is the strongest that blows nothing (RAIN.blown.fromMph); the hurricane's own wind is `storm`.
const calm = { visibilityM: null, windFromDeg: 270, windMph: 9, headingDeg: 0 }, gale = { ...calm, windMph: RAIN.blown.fromMph }, storm = { ...calm, windMph: 81 };
const veil = (level: 'high' | 'low', air: typeof calm, reducedMotion = false): { x: number; lean: number } => {
  const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000, layout: 'desktop', level });
  updateRainUniforms(u, air);
  updateRainWeather(u, undefined, { bars: 0, loopSeconds: 8, reducedMotion });
  return { x: u.uVeil.value.x, lean: u.uVeilLean.value.x };
};

describe('the veil of a column leaned out from under its cloud', () => {
  it('stands out by its lean: none of it under a breeze, all of it under a gale, none of it under the hurricane\'s upright fall', () => {
    expect(veilOut(0)).toBe(0);
    expect(veilOut(veil('high', calm).lean)).toBe(0);
    expect(veilOut(veil('high', gale).lean)).toBe(1);
    expect(veilOut(-veil('high', gale).lean)).toBe(1); // to either side
    expect(veilOut(veil('high', storm).lean)).toBe(0); expect(veil('high', storm).lean).toBe(veil('high', { ...calm, windMph: RAIN.blown.leanMph }).lean);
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
    expect(whole).toBeCloseTo(veil('high', calm).x, 12); // with every drop the lean changes nothing
    // The hurricane's fall, upright and blown to haze: the breeze's rule of the level, thicker by RAIN.blown.veil.
    expect(veil('high', storm).x).toBeCloseTo(veil('high', calm).x * RAIN.blown.veil, 12);
    expect(veil('low', storm).x / veil('high', storm).x).toBeCloseTo(veilByLevel('low'), 12);
    expect(veil('low', gale).x / whole).toBeCloseTo(RAIN.levelCount.low, 12);
    expect(veil('high', gale, true).x / whole).toBeCloseTo(RAIN.reduced.countK, 12);
    expect(veil('low', gale, true).x / whole).toBeCloseTo(RAIN.levelCount.low * RAIN.reduced.countK, 12);
  });

  it('thicker than its most it is no flat band: its most is of its depth before the thinning, taken by the drops kept and thinned faster to its rim where it leans out', () => {
    // The most is the most of the depth, so the thinning to the rim shapes a thick column as it shapes a thin one.
    expect(VEIL_FRAG).toContain('float cover = 1.0 - exp(-min(uVeil.x * path, -log(1.0 - uVeil.w)) * thin);');
    expect(VEIL_FRAG).not.toMatch(/min\(1\.0 - exp\(/);
    const most = (-Math.log(1 - RAIN.veil.most)), cover = (depth: number, thin: number): number => 1 - Math.exp(-Math.min(depth, most) * thin);
    expect(cover(50, 1)).toBeCloseTo(RAIN.veil.most, 12); // on its axis a thick column is at its most
    expect(cover(50, 0.5)).toBeLessThan(RAIN.veil.most * 0.6); // and half thinned it is well under it: no flat top
    expect(cover(0.2, 0.5)).toBe(1 - Math.exp(-0.1)); // a column under its most is drawn as it was
    const read = (level: 'high' | 'low', air: typeof calm, reducedMotion = false): { most: number; side: number } => {
      const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000, layout: 'desktop', level });
      updateRainUniforms(u, air); updateRainWeather(u, undefined, { bars: 0, loopSeconds: 8, reducedMotion });
      return { most: u.uVeil.value.w, side: u.uVeilSoft.value.x };
    };
    for (const level of ['high', 'low'] as const) expect(read(level, calm)).toEqual({ most: RAIN.veil.most, side: RAIN.veil.soft.side }); // under a breeze nothing is moved
    expect(read('low', calm, true)).toEqual({ most: RAIN.veil.most, side: RAIN.veil.soft.side });
    expect(read('high', gale)).toEqual({ most: RAIN.veil.most, side: RAIN.veil.soft.sideOut });
    expect(read('low', gale).most).toBeCloseTo(RAIN.veil.most * RAIN.levelCount.low, 12);
    expect(read('high', gale, true).most).toBeCloseTo(RAIN.veil.most * RAIN.reduced.countK, 12);
    expect(read('low', gale, true).most).toBeCloseTo(RAIN.veil.most * RAIN.levelCount.low * RAIN.reduced.countK, 12);
    // The hurricane's upright fall: the blown fall's most on every level, the breeze's side.
    for (const level of ['high', 'low'] as const) expect(read(level, storm)).toEqual({ most: RAIN.blown.most, side: RAIN.veil.soft.side });
    expect(RAIN.veil.soft.sideOut).toBeGreaterThan(RAIN.veil.soft.side);
  });
});
