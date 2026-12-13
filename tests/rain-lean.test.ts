// The lean of the rain follows the data (kit/spec/MOTION.md M7; 2.3, Lean of rain; 3.0, Side of the wind; 3.6, Numbers).
import { describe, expect, it } from 'vitest';
import config from '../config/showcase.json';
import { leanTan, rainLean, terminalMS } from '../src/world/weather/lean';
import { RAIN } from '../src/world/weather/settings';
import { rainUniforms, updateRainUniforms } from '../src/world/weather/setup';
import { SLOT, VEIL_FRAG, VEIL_VERT } from '../src/world/weather/shaders';
import { bornMidM } from '../src/world/weather/slots';

const G = 9.81, FALL = 0.23;
const deg = (tan: number) => (Math.atan(tan) * 180) / Math.PI;
const kind = config.kinds.rainbow;
const moment = { windFromDeg: kind.windFromDeg, windMph: kind.windMph, headingDeg: kind.headingDeg };

describe('the lean of the rain', () => {
  it('at the showcase moment (W 9 mph, heading 332) leans to screen right: about 15 degrees at 1.2 mm, 6 at 3 mm', () => {
    const lean = rainLean(moment);
    expect(lean[0]).toBeCloseTo(0.88, 2);
    expect(lean[1]).toBeCloseTo(2.7, 2);
    expect(Math.abs(deg(leanTan(1.2, FALL, lean, G)) - 15)).toBeLessThan(1.5);
    expect(Math.abs(deg(leanTan(3, FALL, lean, G)) - 6)).toBeLessThan(1.5);
  });

  it('matches the law of 2.3 before the across-screen share: 16 and 6 degrees at 9 mph, 43 and 21 at 17 mph', () => {
    const whole = (mph: number): [number, number] => [1, rainLean({ windFromDeg: 270, windMph: mph, headingDeg: 0 })[1]];
    expect(Math.abs(deg(leanTan(1.2, FALL, whole(9), G)) - 16)).toBeLessThan(1.5);
    expect(Math.abs(deg(leanTan(3, FALL, whole(9), G)) - 6)).toBeLessThan(1.5);
    expect(Math.abs(deg(leanTan(1.2, FALL, whole(17), G)) - 43)).toBeLessThan(2.5);
    expect(Math.abs(deg(leanTan(3, FALL, whole(17), G)) - 21)).toBeLessThan(2.5);
  });

  it('flips its side when the wind flips its side, and a small drop leans more than a big one', () => {
    const right = rainLean(moment), left = rainLean({ ...moment, windFromDeg: (moment.windFromDeg + 180) % 360 });
    expect(leanTan(1.2, FALL, right, G)).toBeGreaterThan(0);
    expect(leanTan(1.2, FALL, left, G)).toBeCloseTo(-leanTan(1.2, FALL, right, G), 9);
    expect(leanTan(0.6, FALL, right, G)).toBeGreaterThan(leanTan(1.2, FALL, right, G));
    expect(leanTan(1.2, FALL, right, G)).toBeGreaterThan(leanTan(3, FALL, right, G));
  });

  it('is zero under 3 mph, with no wind in the frame, and never over the cap', () => {
    expect(RAIN.calmMph).toBe(3);
    expect(leanTan(1.2, FALL, rainLean({ ...moment, windMph: 2.9 }), G)).toBe(0);
    expect(leanTan(1.2, FALL, rainLean({ ...moment, windMph: 0 }), G)).toBe(0);
    expect(leanTan(1.2, FALL, rainLean({ ...moment, windMph: null }), G)).toBe(0);
    expect(deg(leanTan(0.5, FALL, rainLean({ ...moment, windFromDeg: 242, windMph: 60 }), G))).toBeLessThanOrEqual(RAIN.leanMostDeg + 1e-9);
  });

  it('comes in by a smooth step from the calm to RAIN.leanWholeMph: no snap where the wind crosses the calm, and the law whole from there on', () => {
    const whole = (mph: number) => mph * 0.44704 * RAIN.windAtSculpture, wind = (mph: number) => rainLean({ ...moment, windMph: mph })[1];
    expect(RAIN.leanWholeMph).toBeGreaterThan(RAIN.calmMph);
    expect(wind(RAIN.calmMph)).toBe(0);
    expect(deg(leanTan(1.2, FALL, rainLean({ ...moment, windMph: RAIN.calmMph + 0.01 }), G))).toBeLessThan(0.01);
    for (const mph of [RAIN.leanWholeMph, kind.windMph, 17]) expect(wind(mph)).toBe(whole(mph));
    let last = 0;
    for (let mph = RAIN.calmMph; mph <= RAIN.leanWholeMph; mph += 0.25) { const now = wind(mph); expect(now).toBeGreaterThanOrEqual(last); expect(now).toBeLessThanOrEqual(whole(mph)); last = now; }
  });

  it('reaches the shader from the frame\'s air: the holder the slots read is written each frame, and the law is in the slots\' text', () => {
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 1, focalPx: 1000 });
    expect(u.uLeanK.value.x).toBe(0);
    updateRainUniforms(u, moment);
    expect(u.uLeanK.value.x).toBeCloseTo(rainLean(moment)[0], 6);
    expect(u.uLeanK.value.y).toBeCloseTo(rainLean(moment)[1], 6);
    updateRainUniforms(u, { ...moment, windMph: 1 });
    expect(u.uLeanK.value.y).toBe(0);
    expect(SLOT).toMatch(/float way = w \* T - q \* log\(1\.0 \+ w \* T \/ q\);/);
    expect(SLOT).toMatch(/return clamp\(uLeanK\.x \* way \/ fall, -LEAN_MOST, LEAN_MOST\);/);
    expect(terminalMS(1)).toBeCloseTo(4.0, 1);
  });

  it('the veil leans with its fall: plumb in still air, at the cap under a gale, held upright under the hurricane, counted from the births', () => {
    const storm = config.kinds.hurricane, air = { windFromDeg: storm.windFromDeg, windMph: storm.windMph, headingDeg: storm.headingDeg };
    expect(bornMidM([{ beadY: 0.2 }, { beadY: 0.4 }])).toBeCloseTo(0.3, 9);
    expect(bornMidM([])).toBe(0);
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 1, focalPx: 1000, bornM: 0.3 });
    expect(u.uVeilLean.value.x).toBe(0);
    expect(u.uVeilLean.value.y).toBe(0.3);
    expect(rainUniforms({ shutterS: 1 / 60, minDrawPx: 1, focalPx: 1000 }).uVeilLean.value.y).toBe(RAIN.veil.topM);
    updateRainUniforms(u, { windFromDeg: null, windMph: null, headingDeg: null });
    expect(u.uVeilLean.value.x).toBe(0); // still air: the column stands plumb, as it stood
    // D659 (Dec 12, 2026, 6:16 PM MT): the hurricane's fall, blown whole, leans by no more wind than RAIN.blown.leanMph.
    updateRainUniforms(u, air);
    expect(u.uVeilLean.value.x).toBeCloseTo(leanTan(RAIN.veil.leanMm, 0.3, rainLean({ ...air, windMph: RAIN.blown.leanMph }), G), 9);
    expect(Math.abs(deg(u.uVeilLean.value.x))).toBeLessThan(15);
    const gale = { ...air, windMph: RAIN.blown.fromMph };
    updateRainUniforms(u, gale);
    expect(u.uVeilLean.value.x).toBeCloseTo(leanTan(RAIN.veil.leanMm, 0.3, rainLean(gale), G), 9);
    expect(Math.abs(deg(u.uVeilLean.value.x))).toBeCloseTo(RAIN.leanMostDeg, 6); // the strongest wind that blows nothing: the cap, as the drops
    expect(Math.sign(u.uVeilLean.value.x)).toBe(Math.sign(u.uLeanK.value.x)); // to the drops' own side
    updateRainUniforms(u, moment);
    expect(Math.abs(deg(u.uVeilLean.value.x))).toBeLessThan(15); // the showcase's light wind: a small lean
    expect(VEIL_VERT).toContain('wp.x += uVeilLean.x * (uVeilLean.y - wp.y);');
    expect(VEIL_FRAG).toContain('eye.xz - vec2(uVeilLean.x * (uVeilLean.y - eye.y), 0.0)');
    expect(VEIL_FRAG).toContain('d.xz + vec2(uVeilLean.x * d.y, 0.0)');
  });
});
