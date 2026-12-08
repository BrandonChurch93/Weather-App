// A small thing's own light against the hour (src/world/small/ownlight.ts): the half sun of `sunrise` and `sunset` is
// no brighter on the screen at night than at the dusk it was fit at, so its glow stays inside its box. On
// `/now?kind=thunderstorm` (10:00 PM) it threw a wide orange glow over the black ground: the picture's exposure is 9.3
// times the default Now's there, and the light was the same.
import { describe, expect, it } from 'vitest';
import { exposureOf } from '../src/world/sky/air';
import { heldFire, piecesOf } from '../src/world/small';
import { ownLightLevel, ownLightShare } from '../src/world/small/ownlight';
import { DRAWN_CODES, OWN_LIGHT } from '../src/world/small/settings';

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
