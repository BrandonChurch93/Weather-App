// The trial of which sun the near bodies take (the lead's mail of 10:59, D205): OFF by default, so every body takes
// the sun it took before. ON, the bodies take what the air above the eye leaves and the sky's cloud keeps its own.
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
  it('is off: the bodies take the sun after the fitted low air, as before', () => {
    expect(NEAR_SUN.afterAir).toBe(false);
    const u = skyUniforms();
    setSky(u, state);
    const direct = sunDirect(sun.altitudeDeg, SHOWCASE_PLACE.heightM, visibilityKm);
    three(u.uSunCol.value).forEach((v, i) => expect(v).toBeCloseTo(direct[i]!, 5));
  });

  it('on, hands the bodies what the air above the eye leaves and leaves the cloud its own sun', () => {
    const off = skyUniforms();
    setSky(off, state);
    const on = skyUniforms();
    NEAR_SUN.afterAir = true;
    try { setSky(on, state); } finally { NEAR_SUN.afterAir = false; }
    const after = sunAfterAir(sun.altitudeDeg, SHOWCASE_PLACE.heightM, visibilityKm);
    three(on.uSunCol.value).forEach((v, i) => expect(v).toBeCloseTo(after[i]!, 5));
    expect(three(on.uSunBand.value)).toEqual(three(off.uSunBand.value));
    // The air above the eye leaves more of the green and the blue than the far bank sun has.
    const a = three(on.uSunCol.value), d = three(off.uSunCol.value);
    expect(a[1]! / a[0]!).toBeGreaterThan(d[1]! / d[0]!);
    expect(a[2]! / a[0]!).toBeGreaterThan(d[2]! / d[0]!);
  });
});
