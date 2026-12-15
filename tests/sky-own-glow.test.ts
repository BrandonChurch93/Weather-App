// A kind's glow with a light of its own (src/world/sky/constants.ts LOW_GLOW.ownByKind; the lead's order of 7:00 PM
// MT, Dec 6, 2026: snow's glow). A stand-in named as one: the dawn under the far edge of the deck, at the sun's own
// bearing, in the low glow's own fall. Its mean over the horizon's ring joins the horizon's fill.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LOW_GLOW } from '../src/world/sky/constants';
import { SKY, setSky, skyUniforms } from '../src/world/sky';
import { ownGlow } from '../src/world/sky/air';
import { sunInStage } from '../src/world/light/bodies';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
const three = (v: unknown): number[] => Array.from(v as number[]);
const sunOf = (kind: string) => { const k = (showcase.kinds as Record<string, { testTime: string; headingDeg: number }>)[kind]!; return sunInStage(Date.parse(k.testTime), SHOWCASE_PLACE, k.headingDeg); };
const sky = (kind: string, layout?: string) => {
  const u = skyUniforms(), sun = sunOf(kind);
  setSky(u, { sunDirection: sun.direction, sunAltitudeDeg: sun.altitudeDeg, loop01: 0, kind, layout });
  return u;
};

describe('a kind\'s glow with a light of its own', () => {
  it('stands in the kinds named and in no other: 0, 0, 0 elsewhere, so their sky is as it was', () => {
    for (const kind of Object.keys(LOW_GLOW.ownByKind)) expect(showcase.kinds, kind).toHaveProperty(kind);
    for (const kind of Object.keys(showcase.kinds)) {
      const u = sky(kind, 'desktop');
      if (LOW_GLOW.ownByKind[kind]) continue;
      expect(three(u.uLowGlowOwn.value), kind).toEqual([0, 0, 0]);
      const g = LOW_GLOW.byLayout.desktop!;
      expect(three(u.uLowGlow.value), kind).toEqual([g.atDeg, g.reachDeg, g.heightDeg]);
      expect(three(u.uLowGlowHide.value), kind).toEqual([g.behindCloud, 0, g.leftReach]);
    }
    expect(ownGlow(null, [0, 0, -1], -2)).toEqual({ light: [0, 0, 0], place: null, ring: [0, 0, 0], wide: [0, 0, 0] });
    expect(ownGlow('sunny', [0, 0, -1], -2)).toEqual({ light: [0, 0, 0], place: null, ring: [0, 0, 0], wide: [0, 0, 0] });
  });

  it('stands at the sun\'s own bearing at the kind\'s test time, whole, with no cloud hiding it and no bars', () => {
    for (const [kind, g] of Object.entries(LOW_GLOW.ownByKind)) {
      const sun = sunOf(kind), u = sky(kind, 'desktop');
      const bearing = Math.atan2(sun.direction[0]!, -sun.direction[2]!) / RAD;
      // The dawn of the kind's test time: the sun under the horizon and inside the heights of the whole glow.
      expect(sun.altitudeDeg, kind).toBeGreaterThan(g.sunDeg[1]);
      expect(sun.altitudeDeg, kind).toBeLessThan(g.sunDeg[2]);
      expect(three(u.uLowGlowOwn.value), kind).toEqual([...g.light]);
      expect(three(u.uLowGlow.value), kind).toEqual([bearing, g.reachDeg, g.heightDeg]);
      expect(three(u.uLowGlowHide.value), kind).toEqual([0, 0, 1]);
      // No layout moves it: the place is the world's, the same in every frame.
      expect(three(sky(kind).uLowGlow.value), kind).toEqual([bearing, g.reachDeg, g.heightDeg]);
      expect(three(sky(kind, 'iphone').uLowGlow.value), kind).toEqual([bearing, g.reachDeg, g.heightDeg]);
    }
    // Snow's dawn lies to the left of the heading, past the Desktop frame's left edge and inside the glow's reach of it.
    const snow = three(sky('snow').uLowGlow.value);
    expect(snow[0]).toBeLessThan(-30);
    expect(snow[0]).toBeGreaterThan(-45);
  });

  it('is a thing of the dawn and the dusk: none by day and none by night', () => {
    for (const [kind, g] of Object.entries(LOW_GLOW.ownByKind)) {
      expect(g.sunDeg[0]).toBeLessThan(g.sunDeg[1]);
      expect(g.sunDeg[1]).toBeLessThan(g.sunDeg[2]);
      expect(g.sunDeg[2]).toBeLessThan(g.sunDeg[3]);
      for (const deg of [-90, -20, g.sunDeg[0], g.sunDeg[3], 20, 60]) expect(ownGlow(kind, [0, 0, -1], deg).light, `${kind} ${deg}`).toEqual([0, 0, 0]);
      for (const deg of [g.sunDeg[1], (g.sunDeg[1] + g.sunDeg[2]) / 2, g.sunDeg[2]]) expect(ownGlow(kind, [0, 0, -1], deg).light, `${kind} ${deg}`).toEqual([...g.light]);
      const coming = ownGlow(kind, [0, 0, -1], (g.sunDeg[0] + g.sunDeg[1]) / 2).light, going = ownGlow(kind, [0, 0, -1], (g.sunDeg[2] + g.sunDeg[3]) / 2).light;
      for (let c = 0; c < 3; c += 1) { expect(coming[c]).toBeCloseTo(g.light[c]! / 2, 9); expect(going[c]).toBeCloseTo(g.light[c]! / 2, 9); }
    }
  });

  it('joins the horizon\'s fill by its mean over the horizon\'s ring and no other fill', () => {
    // The streak (the lead's mends of 12:57 AM MT, Dec 7, 2026): level, so its mean is its length (the two shares of
    // the reach its soft end runs between, summed) times its height summed over the ring's 15 degrees, lifted by
    // ownLiftDeg. The wide part of the same light is a smooth bell: its width's whole sum times its height's sum over
    // the ring by channel.
    expect(LOW_GLOW.fall).toBe(3);
    // The streak's own fall up and down is a bell since Dec 11, 2026 (ownFall; it was the low glow's fall, 3: a bar).
    expect(LOW_GLOW.ownFall).toBe(2);
    expect(LOW_GLOW.ownThin).toBeGreaterThan(0);
    expect(LOW_GLOW.ownThin).toBeLessThan(1);
    const over = (fn: (el: number) => number): number => { let sum = 0; for (let i = 0; i < 1500; i += 1) sum += fn((i + 0.5) / 100) / 100; return sum; };
    for (const [kind, g] of Object.entries(LOW_GLOW.ownByKind)) {
      const sun = sunOf(kind), own = ownGlow(kind, sun.direction, sun.altitudeDeg);
      // Over the streak its soft part since the lead's D1927 (ownHalo: a share of the same light, so many times as
      // tall and as long, coming in across the streak's own height so that the dark under the streak stays).
      const [soft, tall, long] = LOW_GLOW.ownHalo;
      expect(soft).toBeGreaterThan(0);
      expect(soft).toBeLessThan(0.5);
      const smooth = (t: number): number => { const c = Math.min(Math.max(t, 0), 1); return c * c * (3 - 2 * c); };
      const bell = (el: number, heightDeg: number): number => Math.exp(-0.5 * Math.pow(Math.abs(el - LOW_GLOW.ownLiftDeg) / heightDeg, LOW_GLOW.ownFall));
      const ofRing = (g.reachDeg * (LOW_GLOW.ownEnd[0] + LOW_GLOW.ownEnd[1]) * (over((el) => bell(el, g.heightDeg)) + soft * long * over((el) => smooth(((el - LOW_GLOW.ownLiftDeg) / g.heightDeg + 1) / 2) * bell(el, g.heightDeg * tall)))) / (360 * 15);
      for (let c = 0; c < 3; c += 1) {
        const wideOfRing = (LOW_GLOW.wideDeg[0] * Math.sqrt(2 * Math.PI) * over((el) => Math.exp(-0.5 * Math.pow(el / LOW_GLOW.wideDeg[c + 1]!, 2)))) / (360 * 15);
        expect(own.ring[c]!).toBeCloseTo(g.light[c]! * ofRing + g.wide[c]! * wideOfRing, 9);
        // The wide part is entered whole at the kind's test time and is the weaker light by far.
        expect(own.wide[c]!).toBe(g.wide[c]!);
        expect(g.wide[c]!).toBeLessThan(Math.max(...g.light) / 5);
      }
      // A small share: a strip on the line is a small part of the ring.
      expect(ofRing).toBeGreaterThan(0);
      expect(ofRing).toBeLessThan(0.02);
      // The horizon's fill is the kind's own plus that mean, written once; the other two fills do not take it.
      const u = sky(kind);
      expect(three(u.uHorizonLight.value).every((v, c) => v > own.ring[c]!)).toBe(true);
    }
    const index = readFileSync('src/world/sky/index.ts', 'utf8');
    expect(index.split('own.ring').length - 1).toBe(1);
    expect(index).toContain('put(u.uHorizonLight, fill.horizon.map((v, i) => v + own.ring[i]!));');
    expect(index).toContain('put(u.uZenithLight, fill.zenith); put(u.uHorizonLight, fill.horizon); put(u.uSeaUp, fill.seaUp);');
  });

  it('is two terms of one light where the low glow is worked, a level streak and a wide bell: no new guarded maths', () => {
    expect(SKY.split('uniform vec3 uDeckRelief, uDeckBand, uLowGlowOwn, uLowGlowWide;').length - 1).toBe(1);
    expect(SKY.split('uLowGlowOwn').length - 1).toBe(2);
    expect(SKY.split('uLowGlowWide').length - 1).toBe(2);
    expect(SKY).toContain(' * uLowGlowGain * (body * uBreakShape.z) + uLowGlowOwn * ownStreak + uLowGlowWide * bell;');
    // Both are handed to the panorama, so the ring's light and the sea see the same glow.
    expect(readFileSync('src/world/sky/panorama.ts', 'utf8')).toContain("'uLowGlowHide', 'uLowGlowOwn', 'uLowGlowWide', 'uNightCloud'");
    // The wide part is 0, 0, 0 in every kind with no light of its own.
    for (const kind of Object.keys(showcase.kinds)) if (!LOW_GLOW.ownByKind[kind]) expect(three(sky(kind, 'desktop').uLowGlowWide.value), kind).toEqual([0, 0, 0]);
  });
});
