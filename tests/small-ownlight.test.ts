// A small thing's own light against the hour (src/world/small/ownlight.ts): the half sun of `sunrise` and `sunset` is
// no brighter on the screen at night than at the dusk it was fit at, so its glow stays inside its box. On
// `/now?kind=thunderstorm` (10:00 PM) it threw a wide orange glow over the black ground: the picture's exposure is 9.3
// times the default Now's there, and the light was the same.
import { describe, expect, it } from 'vitest';
import { exposureOf, nightShare } from '../src/world/sky/air';
import { heldFire, nightLit, piecesOf } from '../src/world/small';
import { nightFillTimes, nightLevel, ownLightLevel, ownLightShare } from '../src/world/small/ownlight';
import { DRAWN_CODES, NIGHT_READ, OWN_LIGHT } from '../src/world/small/settings';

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
      // And not put out, but it falls with the night (the lead's order of Dec 6, 2026, 5:27 AM MT: the suns must not be the brightest things in a night): toward `OWN_LIGHT.nightLeft` of the default Now's, never under one level of the light, and under half of dusk's on the screen.
      expect(onScreen(code, THUNDERSTORM_SUN_DEG) / onScreen(code, NOW_SUN_DEG), code).toBeGreaterThan(OWN_LIGHT.nightLeft * 0.7);
      expect(onScreen(code, THUNDERSTORM_SUN_DEG) / onScreen(code, NOW_SUN_DEG), code).toBeLessThan(0.5);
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
        expect(on(THUNDERSTORM_SUN_DEG) / on(NOW_SUN_DEG), code).toBeGreaterThan(OWN_LIGHT.nightLeft * 0.7);
        expect(on(THUNDERSTORM_SUN_DEG) / on(NOW_SUN_DEG), code).toBeLessThan(0.5);
        expect(heldFire(piece.dress, code, 1)).toBe(piece.dress);
      }
    }
    // The half sun takes its share where it is made, never twice.
    const dome = piecesOf('sunset', SPAN, 'small', PX, 'box', 0.5)!.find((piece) => piece.key === 'dome')!;
    expect(heldFire(dome.dress, 'sunset', 0.5)).toBe(dome.dress);
  });
  it('by night a moon and a star take more of the same fills of light(), by the sky\'s own night number, and no light is added; by day and at the default Now nothing changes', () => {
    // The night's step is the sky's night number in steps: 0 to the end of civil twilight, all of it from the end of astronomical twilight.
    expect(nightLevel(NOW_SUN_DEG)).toBe(0);
    expect(nightLevel(-5)).toBe(0);
    expect(nightLevel(undefined)).toBe(0);
    expect(nightLevel(-30)).toBe(NIGHT_READ.levels);
    for (let deg = -30; deg <= 90; deg += 0.5) expect(nightLevel(deg)).toBe(Math.round(nightShare(deg) * NIGHT_READ.levels));
    expect(nightFillTimes(0)).toBe(1);
    expect(nightFillTimes(NIGHT_READ.levels)).toBe(1 + NIGHT_READ.fillTimes);
    for (const code of ['I06', 'I07']) for (const [scale, where] of [['small', 'box'], ['medium', 'ring']] as const) {
      const milks = piecesOf(code, SPAN, scale, PX, where)!.filter((piece) => piece.dress.milk?.fill);
      expect(milks.length, code).toBeGreaterThan(0);
      for (const piece of milks) {
        // At level 0 the dress is the very one handed in: the key and the pixels of every hour that is not night are as they were.
        expect(nightLit(piece.dress, code, 0)).toBe(piece.dress);
        const lit = nightLit(piece.dress, code, NIGHT_READ.levels), was = piece.dress.milk!.fill!, now = lit.milk!.fill!;
        for (let k = 0; k < 3; k++) expect(now[k]).toBeCloseTo(was[k] * (1 + NIGHT_READ.fillTimes), 9);
        // Nothing else of the dress moves: no fire, no light of its own, the same sun, cover and brightness.
        expect({ ...lit, milk: { ...lit.milk, fill: was } }).toEqual(piece.dress);
        expect(lit.fire).toBeUndefined();
      }
    }
    // A body with a fire of its own is left as it is: it falls with the night instead.
    expect([...NIGHT_READ.except].sort()).toEqual([...OWN_LIGHT.codes].sort());
    for (const code of NIGHT_READ.except) for (const piece of piecesOf(code, SPAN, 'medium', PX, 'ring') ?? []) expect(nightLit(piece.dress, code, NIGHT_READ.levels)).toBe(piece.dress);
    // The held light falls with the night to `nightLeft` of what it was held to.
    expect(ownLightShare(-30)).toBeCloseTo(Math.min(1, exposureOf(OWN_LIGHT.fitSunDeg) / exposureOf(-30)) * OWN_LIGHT.nightLeft, 9);
  });
});
