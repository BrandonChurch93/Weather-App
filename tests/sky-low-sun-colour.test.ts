// The low sun's colour in the open sky (src/world/sky/constants.ts LOW_SUN; the lead's fault of 4:41 PM MT, Dec 11,
// 2026: "no dusk colour 22 minutes before sunset on live Denver"). A first form, authored: a warm light all round
// the horizon and a bell at the sun's own bearing, in the kinds named, between the sun heights named. Itself it only adds (the air under it gives way by LOW_SUN.takes),
// and at every kind's test time it is 0, so the approved frames stand to the bit.
import { describe, expect, it } from 'vitest';
import { LOW_SUN } from '../src/world/sky/constants';
import { setSky, skyUniforms } from '../src/world/sky';
import { exposureOf, lowSunColour } from '../src/world/sky/air';
import { sunInStage } from '../src/world/light/bodies';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
const three = (v: unknown): number[] => Array.from(v as number[]);
const kinds = showcase.kinds as Record<string, { testTime: string; headingDeg: number }>;
const sunOf = (kind: string) => sunInStage(Date.parse(kinds[kind]!.testTime), SHOWCASE_PLACE, kinds[kind]!.headingDeg);
const at = (deg: number): [number, number, number] => [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)];

describe('the low sun\'s colour in the open sky', () => {
  it('names kinds of the showcase only, and none with a fitted low hour of its own', () => {
    for (const kind of Object.keys(LOW_SUN.byKind)) expect(kinds, kind).toHaveProperty(kind);
    for (const kind of ['rainbow', 'hot', 'snow', 'ice']) expect(LOW_SUN.byKind[kind], kind).toBeUndefined();
  });

  it('is 0 at every kind\'s test time, so every approved frame stands to the bit', () => {
    for (const kind of Object.keys(kinds)) {
      const sun = sunOf(kind), u = skyUniforms();
      setSky(u, { sunDirection: sun.direction, sunAltitudeDeg: sun.altitudeDeg, loop01: 0, kind, layout: 'desktop' });
      expect(three(u.uLowSun.value)[1], `${kind} at ${sun.altitudeDeg.toFixed(1)} degrees`).toBe(0);
      expect(lowSunColour(kind, sun.direction, sun.altitudeDeg).ring, kind).toEqual([0, 0, 0]);
    }
  });

  it('is whole between the two middle heights, gone outside the outer two, and only rises and falls between', () => {
    const [gone0, whole0, whole1, gone1] = LOW_SUN.sunDeg;
    const share = (deg: number): number => lowSunColour('sunny', at(deg), deg).at[2]!;
    expect(share(gone0)).toBe(0); expect(share(gone0 - 5)).toBe(0); expect(share(gone1)).toBe(0); expect(share(40)).toBe(0);
    expect(share(whole0)).toBe(1); expect(share((whole0 + whole1) / 2)).toBe(1); expect(share(whole1)).toBe(1);
    for (let deg = gone0; deg < whole0; deg += 0.25) expect(share(deg + 0.25)).toBeGreaterThanOrEqual(share(deg));
    for (let deg = whole1; deg < gone1; deg += 0.25) expect(share(deg + 0.25)).toBeLessThanOrEqual(share(deg));
  });

  it('is held level in the picture: under levelDeg it is lessened by the exposure\'s own rise, over it it is as given', () => {
    const shown = (deg: number): number => lowSunColour('sunny', at(deg), deg).at[1]! * exposureOf(deg);
    for (const deg of [LOW_SUN.sunDeg[1], (LOW_SUN.sunDeg[1] + LOW_SUN.sunDeg[2]) / 2, LOW_SUN.sunDeg[2]]) expect(shown(deg), `${deg}`).toBeCloseTo(exposureOf(LOW_SUN.levelDeg), 9);
    expect(lowSunColour('sunny', at(3), 3).at[1]!).toBeLessThanOrEqual(1);
    for (let deg = LOW_SUN.sunDeg[0]; deg <= LOW_SUN.sunDeg[3]; deg += 0.25) expect(lowSunColour('sunny', at(deg), deg).at[1]!).toBeLessThanOrEqual(lowSunColour('sunny', at(deg), deg).at[2]!);
  });

  it('stands at the sun\'s own bearing, by the kind\'s share, and is nothing in a kind not named', () => {
    const sun = [Math.sin(30 * RAD) * Math.cos(2 * RAD), Math.sin(2 * RAD), -Math.cos(30 * RAD) * Math.cos(2 * RAD)];
    for (const [kind, part] of Object.entries(LOW_SUN.byKind)) {
      const got = lowSunColour(kind, sun, 2);
      expect(got.at[0], kind).toBeCloseTo(30, 9);
      expect(got.at[2], kind).toBeCloseTo(part, 12);
    }
    for (const kind of [null, undefined, 'fog', 'smoke', 'rain', 'rainbow', 'hot', 'snow', 'ice']) { const none = lowSunColour(kind, sun, 2); expect(none.at[1], `${kind}`).toBe(0); expect(none.at[2], `${kind}`).toBe(0); expect(none.ring, `${kind}`).toEqual([0, 0, 0]); }
  });

  it('is itself only added, is warm (red over green over blue), takes a share of the air under it, and its ring\'s mean joins the horizon\'s fill', () => {
    expect(LOW_SUN.takes).toBeGreaterThanOrEqual(0); expect(LOW_SUN.takes).toBeLessThanOrEqual(1);
    expect(LOW_SUN.luma.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 6);
    for (const c of [0, 1]) { expect(LOW_SUN.ring[c]!).toBeGreaterThan(LOW_SUN.ring[c + 1]!); expect(LOW_SUN.bell[c]!).toBeGreaterThan(LOW_SUN.bell[c + 1]!); expect(LOW_SUN.bellDeg[c + 1]!).toBeGreaterThan(LOW_SUN.bellDeg[c + 2]!); }
    for (const v of [...LOW_SUN.ring, ...LOW_SUN.bell, ...LOW_SUN.bellDeg]) expect(v).toBeGreaterThan(0);
    expect(LOW_SUN.hid).toBeGreaterThanOrEqual(0); expect(LOW_SUN.hid).toBeLessThanOrEqual(1);
    const ring = lowSunColour('sunny', at(2), 2).ring;
    expect(ring[0]!).toBeGreaterThan(ring[1]!); expect(ring[1]!).toBeGreaterThan(ring[2]!); expect(ring[2]!).toBeGreaterThan(0);
    const off = skyUniforms(), on = skyUniforms(), sun = at(2);
    setSky(off, { sunDirection: sun, sunAltitudeDeg: 2, loop01: 0, kind: 'rainbow', layout: 'desktop' });
    setSky(on, { sunDirection: sun, sunAltitudeDeg: 2, loop01: 0, kind: 'sunny', layout: 'desktop' });
    expect(three(off.uLowSun.value)[1]).toBe(0);
    expect(three(on.uLowSun.value)[2]).toBe(1);
    expect(three(on.uLowSun.value)[1]).toBeGreaterThan(0);
    const alone = skyUniforms();
    setSky(alone, { sunDirection: sun, sunAltitudeDeg: 30, loop01: 0, kind: 'sunny', layout: 'desktop' });
    expect(three(alone.uLowSun.value)[1]).toBe(0);
  });
});
