// PRESSURE ALIVE (kit/spec/MOTION.md 6.3, Leading, Supporting, Reduced motion and Tests: "The needle's mean angle equals the formula within 0.5 degree
// at 29.42, 29.92 and 30.42 in (30 degrees left, upright, 30 degrees right), and is 75 degrees at 31.42 in. The rings run inward, stand and run outward
// at a 3-hour change of -0.02, +0.01 and +0.02 in"). Held here: the needle's quiver and the way of the trend (src/scenes/pressure/alive.ts), the
// Pressure scene by them, and the hub's ring of light (src/world/small/hublights.ts, HUB_RINGS).
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { NEEDLE_QUIVER } from '../src/scenes/instruments.settings';
import { needleQuiverDeg, trendWay } from '../src/scenes/pressure/alive';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { GLASS } from '../src/world/glass/settings';
import { hubLights, hubRing } from '../src/world/small/hublights';
import { HUB_RINGS } from '../src/world/small/settings';
import { MOTION } from '../src/world/shared/motion';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const FRAMES = 480, LOOP_BARS = MOTION.loopBars, DAY = 30;

function staged(layout: Layout, inHg: number | null, change: number | null, motionBars: number, reducedMotion = false) {
  const address = parseAddress('/pressure', config);
  const raw: Record<string, number | null> = { 'pres.value': inHg, 'pres.trend': change };
  const values = { get: (name: string) => (raw[name] === null || raw[name] === undefined ? undefined : { raw: raw[name] }), ids: () => [], count: () => 0 } as unknown as SceneValues;
  const frame = stageFrame({ address, format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null }, motionBars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values, config, reducedMotion } as Parameters<typeof stageFrame>[0]);
  const find = (id: string) => frame.objects.find((object) => object.id === id)!;
  return { needle: find('pressure.needle'), hub: find('pressure.hub') };
}
const drawnDeg = (object: { at: { rotation?: readonly number[] } }): number => -(object.at.rotation?.[2] ?? 0);
const key = (lights: ReturnType<typeof hubLights>): string => lights.map((l) => [...l.at, ...(l.round?.u ?? []), ...(l.round?.v ?? []), l.amount].map((n) => n.toFixed(7)).join(',')).join(';');

describe("Pressure's needle", () => {
  it('quivers 0.4 of a degree either way, once every 2 beats, and closes with the loop', () => {
    expect(NEEDLE_QUIVER).toEqual({ deg: 0.4, beats: 2 });
    let ups = 0, most = 0, least = 0, was = needleQuiverDeg(0);
    for (let frame = 1; frame <= FRAMES; frame += 1) {
      const now = needleQuiverDeg((frame / FRAMES) * LOOP_BARS);
      if (was < 0.2 && now >= 0.2) ups += 1;
      most = Math.max(most, now); least = Math.min(least, now); was = now;
    }
    expect(ups).toBe((LOOP_BARS * MOTION.beatsPerBar) / NEEDLE_QUIVER.beats);
    expect(most).toBeCloseTo(0.4, 6);
    expect(least).toBeCloseTo(-0.4, 6);
    expect(needleQuiverDeg(LOOP_BARS)).toBeCloseTo(needleQuiverDeg(0), 9);
    expect(needleQuiverDeg(0.125, true)).toBe(0);
  });
  it("has the formula's angle as its mean over one loop, within half a degree, and is never still", () => {
    for (const layout of LAYOUTS) {
      for (const [inHg, want] of [[29.42, -30], [29.92, 0], [30.42, 30], [31.42, 75]] as const) {
        let sum = 0, before = NaN;
        for (let frame = 0; frame < FRAMES; frame += 1) {
          const { needle } = staged(layout, inHg, 0.01, (frame / FRAMES) * LOOP_BARS), now = drawnDeg(needle);
          expect(needle.values?.deg).toBeCloseTo(want, 9); // the mark the needle is said by stays the formula's
          expect(now).not.toBe(before);
          sum += now; before = now;
        }
        expect(Math.abs(sum / FRAMES - want)).toBeLessThan(0.5);
      }
    }
  });
  it('turns about the ring\'s middle: its foot stays where it is', () => {
    const foot = (bars: number) => { const { needle } = staged('desktop', 30.42, 0, bars), deg = (drawnDeg(needle) * Math.PI) / 180, half = needle.box[1] / 2; return [needle.at.position[0] - Math.sin(deg) * half, needle.at.position[1] - Math.cos(deg) * half]; };
    const rest = foot(0);
    for (const bars of [0.125, 0.3, 0.375, 1.7]) { const now = foot(bars); expect(now[0]).toBeCloseTo(rest[0], 9); expect(now[1]).toBeCloseTo(rest[1], 9); }
  });
  it('stands steady with reduced motion', () => {
    for (const bars of [0.125, 0.375, 1.1]) expect(drawnDeg(staged('desktop', 30.42, 0, bars, true).needle)).toBeCloseTo(30, 9);
    expect(drawnDeg(staged('desktop', 30.42, 0, 0.125).needle)).toBeCloseTo(30.4, 6);
  });
});

describe("the rings of light on Pressure's hub", () => {
  it('the trend is R20\'s: falling at -0.02 in over 3 hours, steady at +0.01, rising at +0.02', () => {
    expect([-0.3, -0.02, -0.01, 0, 0.01, 0.02, 0.3].map(trendWay)).toEqual([-1, -1, 0, 0, 0, 1, 1]);
    expect([null, undefined, NaN, '0.05'].map(trendWay)).toEqual([0, 0, 0, 0]);
    for (const layout of LAYOUTS) expect([-0.02, 0.01, 0.02, null].map((change) => staged(layout, 29.92, change, 0).hub.values?.trend)).toEqual([-1, 0, 1, 0]);
  });
  it('run inward, stand and run outward at a 3-hour change of -0.02, +0.01 and +0.02 in', () => {
    const ways = (change: number) => { let out = 0, inward = 0, was = hubRing(trendWay(change), 0).at; for (let frame = 1; frame < FRAMES; frame += 1) { const now = hubRing(trendWay(change), frame / FRAMES).at; if (now > was) out += 1; if (now < was) inward += 1; was = now; } return { out, inward }; };
    const rising = ways(0.02), falling = ways(-0.02), steady = ways(0.01);
    expect(rising.inward).toBe(HUB_RINGS.rings - 1); // a ring that has reached the rim is followed by one from the middle
    expect(rising.out).toBe(FRAMES - HUB_RINGS.rings);
    expect(falling.out).toBe(HUB_RINGS.rings - 1);
    expect(falling.inward).toBe(FRAMES - HUB_RINGS.rings);
    // Standing: it never leaves its place by more than it breathes.
    for (let frame = 0; frame < FRAMES; frame += 1) expect(Math.abs(hubRing(0, frame / FRAMES).at - HUB_RINGS.stand)).toBeLessThanOrEqual(HUB_RINGS.stand * HUB_RINGS.breathe + 1e-12);
    expect(steady.out).toBeGreaterThan(0);
    expect(steady.inward).toBeGreaterThan(0);
  });
  it('are 4 a loop when the pressure rises or falls, dark where a ring comes and goes', () => {
    expect(HUB_RINGS.rings).toBe(4);
    for (const way of [1, -1]) {
      expect(hubRing(way, 0).light).toBe(0);
      expect(hubRing(way, 0.125).light).toBe(1);
      expect(hubRing(way, 1 / HUB_RINGS.rings).light).toBe(0);
    }
    expect(hubRing(1, 0.01).at).toBeLessThan(hubRing(1, 0.2).at);
    expect(hubRing(-1, 0.01).at).toBeGreaterThan(hubRing(-1, 0.2).at);
  });
  it('swell in place with reduced motion, whatever the way', () => {
    for (const way of [1, 0, -1]) for (const loop of [0, 0.2, 0.6]) expect(hubRing(way, loop, true)).toEqual(hubRing(0, loop));
    const lights = [0, 0.25, 0.5, 0.75].map((loop) => hubRing(0, loop).light);
    expect(Math.max(...lights)).toBe(1);
    expect(Math.min(...lights)).toBeCloseTo(1 - HUB_RINGS.swell, 9);
  });
  // RESTATED Dec 13, 2026 (the glass's builder; the round line, tests/glass-round-light.test.ts): the list was eight bands (`lights.length` the glass's most, each
  // inside the disc by its `at` and `along`); it is one round line, a true circle of the ring's radius in the disc's own plane, inside the disc with its soft width.
  it('are a list the glass can hold, inside the disc, changing every frame and closing with the loop', () => {
    for (const layout of LAYOUTS) {
      const { hub } = staged(layout, 29.92, 0.01, 0), [wide, high] = hub.box;
      for (const way of [1, 0, -1]) {
        let before = '';
        for (let frame = 0; frame < FRAMES; frame += 1) {
          const lights = hubLights(hub.box, way, frame / FRAMES, false, DAY, true);
          expect(lights.length).toBe(1);
          expect(2 * lights.length).toBeLessThanOrEqual(GLASS.innerMost); // a round line takes two of the glass's places
          for (const light of lights) {
            const { u, v } = light.round!, r = Math.hypot(...u);
            expect(light.at).toEqual([0, 0, 0]);
            expect(Math.hypot(...v)).toBeCloseTo(r, 12); // a circle
            expect(u[0] * v[0] + u[1] * v[1] + u[2] * v[2]).toBeCloseTo(0, 12); // its half axes at right angles
            expect(u[0] / r).toBeCloseTo(Math.min(1, wide / high), 12); // turned about the upright as the disc is (src/world/stage/hub.ts)
            expect(r + light.radiusM).toBeLessThanOrEqual(high / 2);
            expect(light.amount).toBeGreaterThanOrEqual(0);
            expect(light.amount).toBeLessThanOrEqual(HUB_RINGS.amount + 1e-12);
          }
          const now = key(lights);
          expect(now).not.toBe(before);
          before = now;
        }
        expect(key(hubLights(hub.box, way, 1, false, DAY, true))).toBe(key(hubLights(hub.box, way, 0, false, DAY, true)));
      }
    }
  });
  it('are held against the hour and lower by night', () => {
    const box = [0.2, 0.217, 0.02], day = hubLights(box, 0, 0.25, false, 40, true)[0].amount, night = hubLights(box, 0, 0.25, false, -30, true)[0].amount;
    expect(hubLights(box, 0, 0.25, false, null, true)[0].amount).toBe(day);
    expect(night).toBeLessThan(day);
    expect(night).toBeGreaterThan(0);
  });
  // RESTATED Dec 12, 2026 (the small things' builder; the lead's ruling of 2:37 PM MT: "Take the ring out until a round line exists"): the three tests above
  // ask for the ring by name (`shown` true). RESTATED Dec 13, 2026 (the glass's builder): a round line exists, so the ring is shown again; it was `shown` false
  // and no light. Asked not to be shown, the hub is still handed none.
  it('is shown as the settings stand, one round line; asked not to be, the hub is handed no light of its own', () => {
    expect(HUB_RINGS.shown).toBe(true);
    for (const way of [1, 0, -1]) for (const reduced of [false, true]) {
      expect(hubLights([0.2, 0.217, 0.02], way, 0.25, reduced, 40, false)).toEqual([]);
      expect(hubLights([0.2, 0.217, 0.02], way, 0.3, reduced, 40).length).toBe(1);
    }
  });
});
