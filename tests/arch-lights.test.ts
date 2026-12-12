// THE POINTS OF LIGHT ALONG THE SUN'S ARCH (kit/spec/MOTION.md 6.4, Ambient: "Points of light run along the arch's tick marks, outward from the sun
// both ways, once per loop"; Reduced motion: "Tick lights at 1 per loop"). Held here: the lights the arch's drawer is handed
// (src/world/small/archlights.ts, ARCH_LIGHTS) on the arch and the sun the Sun scene stages.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { GLASS } from '../src/world/glass/settings';
import { archLights, archLightShare, archSunAt, archTicks } from '../src/world/small/archlights';
import { ARCH_LIGHTS } from '../src/world/small/settings';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const FRAMES = 480, DAY = 30;
const stagedSun = (layout: Layout) => {
  const address = parseAddress('/sun', config);
  const frame = stageFrame({ address, format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null }, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config } as Parameters<typeof stageFrame>[0]);
  return { arch: frame.objects.filter((object) => object.part === ARCH_LIGHTS.part), sun: frame.objects.find((object) => object.part === ARCH_LIGHTS.sun) };
};
const key = (lights: ReturnType<typeof archLights>): string => lights.map((l) => [...l.at, l.amount].map((n) => n.toFixed(7)).join(',')).sort().join(';');

describe("the points of light along the Sun's arch", () => {
  it('the marks are read in their order along the arch, from the left foot over the top to the right foot', () => {
    for (const layout of LAYOUTS) {
      const { arch } = stagedSun(layout), ticks = archTicks(arch);
      expect(ticks.length).toBeGreaterThan(8);
      expect(ticks.length).toBe(arch.filter((one) => typeof one.values.tick === 'number').length);
      const first = ticks[0].at.position, last = ticks[ticks.length - 1].at.position, top = ticks.reduce((a, b) => (b.at.position[1] > a.at.position[1] ? b : a)).at.position;
      expect(first[0]).toBeLessThan(top[0]);
      expect(last[0]).toBeGreaterThan(top[0]);
      expect(first[1]).toBe(Math.min(...ticks.filter((mark) => mark.at.position[0] < top[0]).map((mark) => mark.at.position[1])));
      expect(last[1]).toBe(Math.min(...ticks.filter((mark) => mark.at.position[0] > top[0]).map((mark) => mark.at.position[1])));
      // Neighbours in the order are neighbours on the arch: no step is much longer than the others.
      const steps = ticks.slice(1).map((mark, k) => Math.hypot(mark.at.position[0] - ticks[k].at.position[0], mark.at.position[1] - ticks[k].at.position[1])), sorted = [...steps].sort((a, b) => a - b);
      expect(Math.max(...steps)).toBeLessThan(2.5 * sorted[sorted.length >> 1]);
      // Up the left side, down the right (a longer mark's middle stands further in than its neighbours': by no more than half the longest mark).
      const peak = ticks.findIndex((mark) => mark.at.position === top), slack = Math.max(...ticks.map((mark) => mark.box[1])) / 2;
      for (let k = 1; k <= peak; k += 1) expect(ticks[k].at.position[1]).toBeGreaterThanOrEqual(ticks[k - 1].at.position[1] - slack);
      for (let k = peak + 1; k < ticks.length; k += 1) expect(ticks[k].at.position[1]).toBeLessThanOrEqual(ticks[k - 1].at.position[1] + slack);
      // And always on, left to right, over the round.
      for (let k = 1; k < ticks.length; k += 1) expect(ticks[k].at.position[0]).toBeGreaterThanOrEqual(ticks[k - 1].at.position[0] - slack);
    }
  });
  it('a point goes from the sun to a foot once a loop', () => {
    expect(archLightShare(0, 2, 0)).toBe(0);
    expect(archLightShare(0, 2, 0.5)).toBe(0.5);
    expect(archLightShare(1, 2, 0)).toBe(0.5);
    expect(archLightShare(0, 2, 1)).toBe(0);
    let wraps = 0, was = archLightShare(1, ARCH_LIGHTS.each, 0);
    for (let frame = 1; frame <= FRAMES; frame += 1) { const now = archLightShare(1, ARCH_LIGHTS.each, frame / FRAMES); if (now < was) wraps += 1; else expect(now).toBeGreaterThan(was); was = now; }
    expect(wraps).toBe(1);
  });
  it('run outward from the sun both ways on the staged arch, a list the glass can hold, never still, closing with the loop', () => {
    for (const layout of LAYOUTS) {
      const { arch, sun } = stagedSun(layout), ticks = archTicks(arch), origin = arch[arch.length >> 1].at.position;
      expect(sun).toBeDefined();
      const from = archSunAt(ticks, sun!.at.position);
      expect(from).toBeGreaterThan(0);
      expect(from).toBeLessThanOrEqual(ticks.length - 1);
      const sides = (from < ticks.length - 1 - 1e-9 ? 1 : 0) + 1;
      // Where a light stands along the marks' line, in marks: the place on the line nearest it.
      const alongOf = (light: { at: readonly number[] }) => archSunAt(ticks, [light.at[0] + origin[0], light.at[1] + origin[1]]);
      let before = '';
      const far: number[][] = [];
      for (let frame = 0; frame < FRAMES; frame += 1) {
        const lights = archLights(arch, sun!.at.position, frame / FRAMES, false, DAY);
        expect(lights.length).toBe(sides * ARCH_LIGHTS.each);
        expect(lights.length).toBeLessThanOrEqual(GLASS.innerMost);
        for (const light of lights) { expect(light.amount).toBeGreaterThanOrEqual(0); expect(light.amount).toBeLessThanOrEqual(ARCH_LIGHTS.amount + 1e-12); }
        far.push(lights.map((light) => Math.abs(alongOf(light) - from)));
        const now = key(lights);
        expect(now).not.toBe(before);
        before = now;
      }
      // Each point's way from the sun only grows, but for the once a loop it starts again at the sun.
      for (let light = 0; light < far[0].length; light += 1) {
        let back = 0;
        for (let frame = 1; frame < FRAMES; frame += 1) if (far[frame][light] < far[frame - 1][light] - 1e-6) back += 1;
        expect(back).toBeLessThanOrEqual(1);
      }
      // A point that has just started stands at the sun's place on the marks' line and is dark; half way it is whole.
      const start = archLights(arch, sun!.at.position, 0, false, DAY);
      expect(start[0].amount).toBe(0);
      expect(alongOf(start[0])).toBeCloseTo(from, 6);
      expect(Math.max(...archLights(arch, sun!.at.position, 0.25, false, DAY).map((light) => light.amount))).toBeCloseTo(ARCH_LIGHTS.amount, 9);
      expect(key(archLights(arch, sun!.at.position, 1, false, DAY))).toBe(key(start));
    }
  });
  it('with reduced motion one point runs each way', () => {
    const { arch, sun } = stagedSun('desktop');
    expect(ARCH_LIGHTS.reduced).toBe(1);
    expect(archLights(arch, sun!.at.position, 0.3, true, DAY).length).toBeLessThanOrEqual(2 * ARCH_LIGHTS.reduced);
    expect(archLights(arch, sun!.at.position, 0.3, true, DAY).length).toBeGreaterThan(0);
    expect(archLights([], [0, 0, 0], 0.3, false, DAY)).toEqual([]);
  });
  it('by night, with no sun on the arch, the points start at the left foot and go one way over the whole arch', () => {
    const NIGHT = -30;
    for (const layout of LAYOUTS) {
      const { arch } = stagedSun(layout), ticks = archTicks(arch), origin = arch[arch.length >> 1].at.position;
      const alongOf = (light: { at: readonly number[] }) => archSunAt(ticks, [light.at[0] + origin[0], light.at[1] + origin[1]]);
      for (const none of [null, undefined]) {
        let most = 0, before = '';
        for (let frame = 0; frame < FRAMES; frame += 1) {
          const lights = archLights(arch, none, frame / FRAMES, false, NIGHT);
          expect(lights.length).toBe(ARCH_LIGHTS.each);
          // Point 0 starts at the first mark and only goes on, to the last.
          const along = alongOf(lights[0]);
          expect(along).toBeGreaterThanOrEqual(most - 1e-6);
          most = Math.max(most, along);
          const now = key(lights);
          expect(now).not.toBe(before);
          before = now;
        }
        expect(alongOf(archLights(arch, none, 0, false, NIGHT)[0])).toBeCloseTo(0, 6);
        expect(most).toBeGreaterThan(ticks.length - 1.5);
        expect(archLights(arch, none, 0.3, true, NIGHT).length).toBe(ARCH_LIGHTS.reduced);
        expect(key(archLights(arch, none, 1, false, NIGHT))).toBe(key(archLights(arch, none, 0, false, NIGHT)));
      }
    }
    expect(archLights([], null, 0.3, false, NIGHT)).toEqual([]);
  });
  it('the sun\'s small hover moves its place on the marks\' line smoothly, never by a mark at once', () => {
    const { arch, sun } = stagedSun('desktop'), ticks = archTicks(arch), [x, y] = sun!.at.position;
    let was = archSunAt(ticks, [x, y - 0.01]);
    for (let k = 1; k <= 200; k += 1) { const now = archSunAt(ticks, [x, y - 0.01 + (0.02 * k) / 200]); expect(Math.abs(now - was)).toBeLessThan(0.2); was = now; }
  });
  it('are held against the hour and lower by night', () => {
    const { arch, sun } = stagedSun('desktop');
    const sum = (deg: unknown) => archLights(arch, sun!.at.position, 0.3, false, deg).reduce((all, light) => all + light.amount, 0);
    expect(sum(null)).toBe(sum(40));
    expect(sum(-30)).toBeLessThan(sum(40));
    expect(sum(-30)).toBeGreaterThan(0);
  });
});
