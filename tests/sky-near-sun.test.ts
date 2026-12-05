// Which sun the near bodies take (D205, D212): ON on this head, so the bodies take what the air above the eye leaves
// of the sun, and the sky's cloud and its low glow keep the sun after the fitted low air. OFF, every body takes that
// second sun, as before.
import { describe, expect, it } from 'vitest';
import { NEAR_SUN } from '../src/world/sky/constants';
import { farVisibilityKm, setSky, skyUniforms, sunAfterAir, sunDirect } from '../src/world/sky';
import { sunInStage } from '../src/world/light/bodies';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import showcase from '../config/showcase.json';

const kind = showcase.kinds.rainbow as { testTime: string; headingDeg: number };
const sun = sunInStage(Date.parse(kind.testTime), SHOWCASE_PLACE, kind.headingDeg);
const state = { sunDirection: sun.direction, sunAltitudeDeg: sun.altitudeDeg, loop01: 0, kind: 'rainbow' };
const visibilityKm = farVisibilityKm(state.kind, undefined);
const three = (v: unknown): number[] => Array.from(v as number[]);

describe('the near bodies sun, a trial behind one setting', () => {
  it('is on: the bodies take what the air above the eye leaves of the sun', () => {
    expect(NEAR_SUN.afterAir).toBe(true);
    const u = skyUniforms();
    setSky(u, state);
    const after = sunAfterAir(sun.altitudeDeg, SHOWCASE_PLACE.heightM, visibilityKm);
    three(u.uSunCol.value).forEach((v, i) => expect(v).toBeCloseTo(after[i]!, 5));
  });

  it('off, hands the bodies the sun after the fitted low air; on or off, the cloud keeps its own sun', () => {
    const was = NEAR_SUN.afterAir;
    const off = skyUniforms();
    const on = skyUniforms();
    try {
      NEAR_SUN.afterAir = false; setSky(off, state);
      NEAR_SUN.afterAir = true; setSky(on, state);
    } finally { NEAR_SUN.afterAir = was; }
    const direct = sunDirect(sun.altitudeDeg, SHOWCASE_PLACE.heightM, visibilityKm);
    three(off.uSunCol.value).forEach((v, i) => expect(v).toBeCloseTo(direct[i]!, 5));
    const after = sunAfterAir(sun.altitudeDeg, SHOWCASE_PLACE.heightM, visibilityKm);
    three(on.uSunCol.value).forEach((v, i) => expect(v).toBeCloseTo(after[i]!, 5));
    expect(three(on.uSunBand.value)).toEqual(three(off.uSunBand.value));
    // The air above the eye leaves more of the green and the blue than the far bank sun has.
    const a = three(on.uSunCol.value), d = three(off.uSunCol.value);
    expect(a[1]! / a[0]!).toBeGreaterThan(d[1]! / d[0]!);
    expect(a[2]! / a[0]!).toBeGreaterThan(d[2]! / d[0]!);
  });
});
