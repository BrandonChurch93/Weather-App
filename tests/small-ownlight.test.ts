// A small thing's own light against the hour (src/world/small/ownlight.ts): the half sun of `sunrise` and `sunset` is
// no brighter on the screen at night than at the dusk it was fit at, so its glow stays inside its box. On
// `/now?kind=thunderstorm` (10:00 PM) it threw a wide orange glow over the black ground: the picture's exposure is 9.3
// times the default Now's there, and the light was the same.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { exposureOf } from '../src/world/sky/air';
import { heldFire, markBeside, piecesOf } from '../src/world/small';
import { besideOf, markInward, markInwardAt } from '../src/world/small/beside';
import { markLevel, ownLightLevel, ownLightShare } from '../src/world/small/ownlight';
import { DRAWN_CODES, DUST, NIGHT_LINE, OWN_LIGHT, RING_MARK } from '../src/world/small/settings';

const SPAN = 0.02, PX = 30;
// MEASURED Dec 5, 2026 on Desktop (the pipeline's own readout of the sun): the default Now and `/now?kind=thunderstorm`.
const NOW_SUN_DEG = 7.54, THUNDERSTORM_SUN_DEG = -13.46;
// The half sun's own light as it reaches the screen at a sun height: the light its dress is made with, times the picture's exposure there.
const onScreen = (code: string, sunDeg: number): number => {
  const dome = piecesOf(code, SPAN, 'small', PX, 'box', ownLightLevel(sunDeg) / OWN_LIGHT.levels)!.find((piece) => piece.key === 'dome')!;
  return Math.max(...dome.dress.fire!.rgb) * exposureOf(sunDeg);
};

describe('the small things: own light against the hour', () => {
  it('the half sun is no brighter on the screen in the thunderstorm\'s night than at the default Now', () => {
    // What made the fault: the exposure there is over nine times the default Now's.
    expect(exposureOf(THUNDERSTORM_SUN_DEG) / exposureOf(NOW_SUN_DEG)).toBeGreaterThan(9);
    for (const code of ['sunrise', 'sunset']) {
      expect(onScreen(code, THUNDERSTORM_SUN_DEG) / onScreen(code, NOW_SUN_DEG), code).toBeLessThanOrEqual(1);
      // And not put out: within a few levels of the default Now's.
      expect(onScreen(code, THUNDERSTORM_SUN_DEG) / onScreen(code, NOW_SUN_DEG), code).toBeGreaterThan(0.6);
    }
  });
  it('at no sun height is it brighter on the screen than at the height it was fit at; at that height and over, it is as it was', () => {
    const fit = onScreen('sunrise', OWN_LIGHT.fitSunDeg), whole = piecesOf('sunrise', SPAN, 'small', PX)!.find((piece) => piece.key === 'dome')!.dress.fire!.rgb;
    for (let deg = -30; deg <= 90; deg += 0.25) {
      expect(onScreen('sunrise', deg), `${deg}`).toBeLessThanOrEqual(fit * (1 + 1e-9));
      if (deg >= OWN_LIGHT.fitSunDeg) { expect(ownLightLevel(deg)).toBe(OWN_LIGHT.levels); expect(ownLightShare(deg)).toBe(1); }
    }
    expect(ownLightLevel(NOW_SUN_DEG)).toBe(OWN_LIGHT.levels);
    expect(piecesOf('sunrise', SPAN, 'small', PX, 'box', 1)!.find((piece) => piece.key === 'dome')!.dress.fire!.rgb).toEqual(whole);
    // With no sun height told (a pass with no light yet), all of it.
    expect(ownLightLevel(undefined)).toBe(OWN_LIGHT.levels);
  });
  it('every code that holds a fire is held to the hour, the whole suns with the half ones, and no other code is', () => {
    // On Clear Night at 11 PM the hour ring's five suns burned white with a wide orange glow (the lead's order of Dec 6, 2026, 2:46 AM MT).
    const withFire = (DRAWN_CODES as readonly string[]).filter((code) => (['small', 'medium'] as const).some((scale) => (piecesOf(code, SPAN, scale, PX, scale === 'small' ? 'box' : 'ring') ?? []).some((piece) => piece.dress.fire)));
    expect([...withFire].sort()).toEqual([...OWN_LIGHT.codes].sort());
  });
  it('a whole sun is no brighter on the screen in the night than at the default Now, and at the fit\'s height it is the family\'s own', () => {
    for (const code of ['I01', 'I03']) for (const [scale, where] of [['small', 'box'], ['medium', 'ring']] as const) {
      const fires = piecesOf(code, SPAN, scale, PX, where)!.filter((piece) => piece.dress.fire);
      expect(fires.length, code).toBeGreaterThan(0);
      for (const piece of fires) {
        const on = (deg: number): number => Math.max(...heldFire(piece.dress, code, ownLightLevel(deg) / OWN_LIGHT.levels).fire!.rgb) * exposureOf(deg);
        for (let deg = -30; deg <= 90; deg += 0.5) expect(on(deg), `${code} ${deg}`).toBeLessThanOrEqual(on(OWN_LIGHT.fitSunDeg) * (1 + 1e-9));
        expect(on(THUNDERSTORM_SUN_DEG) / on(NOW_SUN_DEG), code).toBeGreaterThan(0.6);
        expect(heldFire(piece.dress, code, 1)).toBe(piece.dress);
      }
    }
    // The half sun takes its share where it is made, never twice.
    const dome = piecesOf('sunset', SPAN, 'small', PX, 'box', 0.5)!.find((piece) => piece.key === 'dome')!;
    expect(heldFire(dome.dress, 'sunset', 0.5)).toBe(dome.dress);
  });
});

// Fault row 578 (the lead's D1113, D1132 and D1149 of Dec 13, 2026). On `/now?kind=dust&time=22:00`, iPad and iPhone, the NOW mark
// stood as a blown white ball in a glare about 200 px wide (the exposure is 9.3 times rainbow's there and the mark's light was the
// same), Dust's twelve hour icons stood at day orange, and under Haze, Smoke and clear night the hour's icon hid the mark at the hour.
describe('the NOW mark and Dust\'s hour icon against the hour', () => {
  // MEASURED Dec 13, 2026 on iPad and iPhone (the page's own light): the four kinds at 10 PM, and rainbow at 7:42 PM.
  const NIGHT_DEG = -13.458, RAINBOW_DEG = 7.543;
  it('the mark keeps all of its light at the suns\' fit height and over, and in the night it is no brighter on the screen than RING_MARK.night of what it is at the fit', () => {
    for (const sunDeg of [OWN_LIGHT.fitSunDeg, RAINBOW_DEG, 20, 60, undefined]) expect(markLevel(sunDeg)).toBe(RING_MARK.steps);
    const fit = exposureOf(OWN_LIGHT.fitSunDeg), onScreen = (sunDeg: number) => (markLevel(sunDeg) / RING_MARK.steps) * exposureOf(sunDeg);
    for (let sunDeg = -18; sunDeg < OWN_LIGHT.fitSunDeg; sunDeg += 0.25) {
      expect(markLevel(sunDeg)).toBeGreaterThanOrEqual(1);
      expect(onScreen(sunDeg)).toBeLessThanOrEqual(fit * (sunDeg <= NIGHT_LINE.fullDeg ? RING_MARK.night : 1) * (1 + 1e-9));
    }
    expect(onScreen(NIGHT_DEG) / fit).toBeGreaterThan(RING_MARK.night * 0.98); // a bead still, not gone: within one step of the share
  });
  it('on an hour\'s seat the mark stands beside the icon on the ring\'s inner side at its own clock angle, and outside the reach it is where it was', () => {
    const B = RING_MARK.beside, ringM = 0.22, spanM = 0.0594, r = 0.008, middle = [0.1, 0.3] as const, at = (deg: number): [number, number, number] => [middle[0] + ringM * Math.sin(deg * Math.PI / 180), middle[1] + ringM * Math.cos(deg * Math.PI / 180), 0.5];
    const seat = at(300), reachM = spanM * B.reach + r, clearM = spanM * B.clear + r, from = (p: readonly [number, number, number]) => Math.hypot(p[0] - seat[0], p[1] - seat[1]);
    expect(B.clear).toBeGreaterThan(0.5); // past the hour's own box
    const onHour = markBeside(seat, seat, middle, spanM, r);
    expect(from(onHour)).toBeCloseTo(clearM, 12);
    expect(Math.hypot(onHour[0] - middle[0], onHour[1] - middle[1])).toBeCloseTo(ringM - clearM, 12); // toward the ring's middle
    expect(Math.atan2(onHour[0] - middle[0], onHour[1] - middle[1])).toBeCloseTo(Math.atan2(seat[0] - middle[0], seat[1] - middle[1]), 12); // its clock angle
    expect(onHour[2]).toBe(seat[2]);
    for (let deg = 290; deg <= 310; deg += 0.05) {
      const p = at(deg), to = markBeside(p, seat, middle, spanM, r);
      if (from(p) >= reachM) expect(to).toBe(p); // the same place, to the bit (rainbow at 7:42 PM is 0.0028 m outside the reach)
      else {
        expect(Math.atan2(to[0] - middle[0], to[1] - middle[1])).toBeCloseTo(Math.atan2(p[0] - middle[0], p[1] - middle[1]), 12);
        expect(from(to)).toBeGreaterThan(reachM * (1 - 1e-9)); // never nearer the seat's middle than where it left the tube
        if (from(p) <= 0.9 * reachM) expect(from(to)).toBeGreaterThan(spanM / 2 + r); // and past the hour's box for nine tenths of the way
      }
    }
    const edge = at(300 + 2 * Math.asin((reachM * (1 - 1e-12)) / (2 * ringM)) * (180 / Math.PI)), near = markBeside(edge, seat, middle, spanM, r);
    expect(from(edge)).toBeLessThan(reachM);
    expect(Math.hypot(near[0] - edge[0], near[1] - edge[1])).toBeLessThan(clearM * 0.01); // no step where it leaves the tube
  });
  it('the word NOW can read the same rule without a draw: by the clock, in px with y down, the ball is where the draw puts it, and ./beside.ts reads the settings alone', () => {
    const text = readFileSync(new URL('../src/world/small/beside.ts', import.meta.url), 'utf8');
    expect(text.match(/^import .*$/gm)).toEqual(["import { RING_MARK } from './settings';"]);
    // The frame's px (y down), the ring as iPad draws it (MEASURED Dec 13, 2026: centre 1194, 736; radius 368 px of 0.22 m).
    const centre = [1194, 736] as const, radius = 368, perM = radius / 0.22, span = 0.0594 * perM, r = 0.008 * perM, B = RING_MARK.beside;
    const on = (face: number): [number, number] => [centre[0] + radius * Math.sin((face * Math.PI) / 6), centre[1] - radius * Math.cos((face * Math.PI) / 6)];
    for (let face = 0; face < 12; face += 1 / 240) {
      const p = on(face), to = markBeside(p, on(Math.round(face)), centre, span, r), inward = markInwardAt(face, radius, span, r);
      expect(Math.hypot(to[0] - centre[0], to[1] - centre[1])).toBeCloseTo(radius - inward, 9);
      if (inward === 0) expect(to).toBe(p);
    }
    for (let hour = 0; hour < 12; hour += 1) expect(markInwardAt(hour, radius, span, r)).toBeCloseTo(span * B.clear + r, 9); // on each of the twelve seats
    expect(markInward(0, span, r)).toBe(span * B.clear + r);
    expect(markInward(span * B.reach + r, span, r)).toBe(0);
    expect(markInwardAt(7.7, radius, span, r)).toBe(0); // rainbow at 7:42 PM: on the tube
    expect(markInwardAt(10 + 16 / 60, radius, span, r)).toBeGreaterThan(0); // 10:16 PM: still beside
    expect(markInwardAt(10 + 17 / 60, radius, span, r)).toBe(0); // 10:17 PM: back on the tube
  });
  it('a rayed sun on the seat is passed on a round path whose every minute is clear of its ray tips, and no other icon changes the reach (D1168 b)', () => {
    const B = RING_MARK.beside, sun = besideOf('I01'), ringM = 0.22, spanM = 0.0594, r = 0.008, tips = RING_MARK.extent.I01! * spanM;
    for (const code of ['I12', 'I06', 'clear-night', null, undefined]) expect(besideOf(code)).toBe(B); // rainbow's 8 seat holds I12: its reach is as it was
    expect(sun.reach).toBeCloseTo(RING_MARK.extent.I01! + B.gap, 12);
    expect(sun.clear).toBe(B.clear); // the ball does not step when the hour passes and a sun takes the seat
    expect(sun.power).toBe(B.round);
    const seat = [ringM * Math.sin((10 * Math.PI) / 6), ringM * Math.cos((10 * Math.PI) / 6)] as const;
    let least = Infinity, off = 0;
    for (let minute = -30; minute <= 30; minute += 0.05) {
      const face = 10 + minute / 60, inward = markInwardAt(face, ringM, spanM, r, sun), at = [(ringM - inward) * Math.sin((face * Math.PI) / 6), (ringM - inward) * Math.cos((face * Math.PI) / 6)] as const;
      least = Math.min(least, Math.hypot(at[0] - seat[0], at[1] - seat[1]) - r - tips);
      if (inward > 0) off += 0.05;
    }
    expect(least).toBeGreaterThan(0.0005); // the ball's edge at least half a millimetre off the ray tips at every minute
    expect(off).toBeGreaterThan(46); expect(off).toBeLessThan(49); // MEASURED consequence: off the tube about 24 minutes each side of a sun's hour
  });
  it('Dust\'s hour icon I30 keeps DUST.night of its held lights in the full night, and with the sun up they are as they were', () => {
    for (const [scale, where] of [['small', 'box'], ['medium', 'ring']] as const) {
      const ribbons = piecesOf('I30', SPAN, scale, PX, where)!.find((piece) => piece.key === 'ribbons')!, moment = { loop: 0.3, px: PX, windMph: 9 };
      const whole = ribbons.lights!(moment), share = ownLightShare(NIGHT_DEG);
      expect(whole.length).toBeGreaterThan(0);
      for (const sunDeg of [0, RAINBOW_DEG, 40]) expect(ribbons.lights!({ ...moment, ownShare: 1, sunDeg })).toEqual(whole);
      const night = ribbons.lights!({ ...moment, ownShare: share, sunDeg: NIGHT_DEG }), dusk = ribbons.lights!({ ...moment, ownShare: 1, sunDeg: NIGHT_LINE.fullDeg / 2 });
      expect(night.length).toBe(whole.length);
      night.forEach((light, n) => { expect(light.amount).toBeCloseTo(whole[n]!.amount * share * DUST.night, 12); expect(light.at).toEqual(whole[n]!.at); });
      dusk.forEach((light, n) => expect(light.amount).toBeCloseTo(whole[n]!.amount * (1 + DUST.night) / 2, 12));
      expect(DUST.night).toBeGreaterThan(0);
      expect(DUST.night).toBeLessThan(0.25);
    }
  });
});
