import { describe, expect, it } from 'vitest';
import { dropShare, farVisibilityKm, fills, hazeDepth, hazeOwnLight, ownLightOf, skyAir } from '../src/world/sky/air';
import { AIR, FAR_AIR } from '../src/world/sky/constants';
import { SKY } from '../src/world/sky/shaders';
import { setSky, skyUniforms } from '../src/world/sky';

const H = 1600;
const sunAt = (altDeg: number) => [0, Math.sin((altDeg * Math.PI) / 180), -Math.cos((altDeg * Math.PI) / 180)];
const three = (v: unknown) => Array.from(v as number[]);

describe('thick haze is bright, not black: the haze\'s own many-times light (Q38)', () => {
  it('gives a fog sky under a high sun that is far brighter than the same air without it, in every direction', () => {
    const vis = farVisibilityKm('fog', 0.25), sun = sunAt(70);
    for (const dir of [[0, 1, 0], [0.7, 0.1, -0.7], [-0.9, 0.3, 0.3]]) {
      const before = skyAir(dir, sun, H, 1, vis, 0), after = skyAir(dir, sun, H, 1, vis, 1);
      for (let i = 0; i < 3; i++) expect(after[i]!).toBeGreaterThan(before[i]! * 50);
      // Even: a fog has no bright side.
      expect(Math.max(...after) / Math.min(...after)).toBeLessThan(1.6);
    }
    const up = skyAir([0, 1, 0], sun, H, 1, vis, 1), low = skyAir([0.7, 0.1, -0.7], sun, H, 1, vis, 1);
    for (let i = 0; i < 3; i++) expect(up[i]! / low[i]!).toBeGreaterThan(0.8);
  });

  it('is the two-stream whole less the direct beam and the light scattered once: nothing in thin air, never more than fell on the layer', () => {
    const y = Math.sin((70 * Math.PI) / 180);
    const fog = hazeOwnLight(y, H, 0.4), clear = hazeOwnLight(y, H, 70);
    for (let i = 0; i < 3; i++) {
      expect(fog[i]!).toBeGreaterThan(0.5 * (y / Math.PI));
      expect(fog[i]!).toBeLessThanOrEqual(y / Math.PI);
      expect(clear[i]!).toBeGreaterThanOrEqual(0);
      expect(clear[i]!).toBeLessThan(fog[i]! * 0.02);
    }
    // It starts as the square of the depth: no first-order light is counted twice.
    const a = hazeOwnLight(y, H, 400)[1]!, b = hazeOwnLight(y, H, 200)[1]!;
    expect(a).toBeGreaterThanOrEqual(0);
    expect(b).toBeGreaterThanOrEqual(a);
    // No sun over the horizon, no light on the layer's top; and off where it is not entered.
    expect(hazeOwnLight(-0.1, H, 0.4)).toEqual([0, 0, 0]);
    expect(hazeOwnLight(y, H, 0.4, 0)).toEqual([0, 0, 0]);
    for (const v of [0.05, 0.4, 2, 8, 70, 300]) for (const alt of [0, 1, 10, 45, 90]) {
      for (const x of hazeOwnLight(Math.sin((alt * Math.PI) / 180), H, v)) expect(Number.isFinite(x) && x >= 0).toBe(true);
    }
  });

  it('takes fog as drops (every colour put out alike) and leaves the haze of 2 km and more as it was', () => {
    expect(dropShare(0.4)).toBe(1);
    expect(dropShare(AIR.fogKm[0])).toBe(1);
    expect(dropShare(AIR.fogKm[1])).toBe(0);
    expect(dropShare(70)).toBe(0);
    const fog = hazeDepth(0.4);
    expect(fog[0]).toBeCloseTo(fog[1]!, 10);
    expect(fog[2]).toBeCloseTo(fog[1]!, 10);
    const haze = hazeDepth(8);
    expect(haze[0]! / haze[1]!).toBeCloseTo(Math.pow(680 / 550, -AIR.hazeAngstrom), 10);
    expect(haze[2]! / haze[1]!).toBeCloseTo(Math.pow(440 / 550, -AIR.hazeAngstrom), 10);
    expect(AIR.dropForward).toBeGreaterThan(AIR.hazeForward);
    expect(AIR.dropForward).toBeLessThan(1);
    // No kind outside the air's own kinds can reach the drops: its far air is never thicker than its named end.
    const least = Math.min(FAR_AIR.clearDefaultKm, ...Object.values(FAR_AIR.clearKm)) * FAR_AIR.thickEnd;
    expect(least).toBeGreaterThanOrEqual(AIR.fogKm[1]);
  });

  it('is written by setSky for fog and haze and is exactly 0 for every other kind, so their skies do not move', () => {
    expect(SKY).toContain('+ uHazeOwn * (1.0 - exp(-uHaze * mvH))');
    expect(FAR_AIR.ownLightKinds).toEqual(['fog', 'haze']);
    for (const k of FAR_AIR.ownLightKinds) expect(FAR_AIR.airKinds).toContain(k);
    const of = (kind: string | null, miles: number | null) => {
      const u = skyUniforms();
      setSky(u, { sunDirection: sunAt(70) as [number, number, number], sunAltitudeDeg: 70, loop01: 0, kind, visibilityMiles: miles });
      return u;
    };
    for (const x of three(of('fog', 0.25).uHazeOwn.value)) expect(x).toBeGreaterThan(0.1);
    for (const x of three(of('haze', 5).uHazeOwn.value)) expect(x).toBeGreaterThan(0);
    for (const k of ['rainbow', 'rain', 'sunny', 'smoke', 'dust', 'thunderstorm', null]) {
      expect(ownLightOf(k)).toBe(0);
      expect(three(of(k, 3).uHazeOwn.value)).toEqual([0, 0, 0]);
      const vis = farVisibilityKm(k, 3);
      expect(fills(70, H, undefined, vis, ownLightOf(k))).toEqual(fills(70, H, undefined, vis));
    }
    // The fog lights the scene: its fill overhead is no longer a thousandth of the haze's.
    const zen = three(of('fog', 0.25).uZenithLight.value), hz = three(of('haze', 5).uZenithLight.value);
    for (let i = 0; i < 3; i++) expect(zen[i]!).toBeGreaterThan(hz[i]!);
  });
});
