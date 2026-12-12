// THE POINTS OF LIGHT ROUND THE RING'S MARKS (kit/spec/MOTION.md 6.1 and 6.3, Ambient: "Points of light slide round the tick marks, once per
// loop"). Held here: the lights the marks' drawer is handed (src/world/small/ticklights.ts, TICK_LIGHTS) on the marks Wind and Pressure stage.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { GLASS } from '../src/world/glass/settings';
import { TICK_LIGHTS } from '../src/world/small/settings';
import { tickLightDeg, tickLights } from '../src/world/small/ticklights';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const FRAMES = 480, DAY = 30;
const marksOf = (route: string, layout: Layout) => {
  const address = parseAddress(route, config);
  const frame = stageFrame({ address, format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null }, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config } as Parameters<typeof stageFrame>[0]);
  return frame.objects.filter((object) => object.part === TICK_LIGHTS.part);
};
const key = (lights: ReturnType<typeof tickLights>): string => lights.map((l) => [...l.at, l.amount].map((n) => n.toFixed(7)).join(',')).sort().join(';');

describe("the points of light round the ring's marks", () => {
  it('go once round the ring a loop, the way a clock\'s hand goes, evenly apart', () => {
    expect(tickLightDeg(0, 0)).toBe(0);
    expect(tickLightDeg(0, 0.25)).toBe(90);
    expect(tickLightDeg(0, 1)).toBe(0);
    for (let point = 0; point < TICK_LIGHTS.points; point += 1) expect(tickLightDeg(point, 0)).toBeCloseTo((360 * point) / TICK_LIGHTS.points, 9);
    let wraps = 0, was = tickLightDeg(1, 0);
    for (let frame = 1; frame <= FRAMES; frame += 1) { const now = tickLightDeg(1, frame / FRAMES); if (now < was) wraps += 1; else expect(now).toBeGreaterThan(was); was = now; }
    expect(wraps).toBe(1);
  });
  it('stand on the marks of Wind and of Pressure, a list the glass can hold, and are never still', () => {
    for (const route of ['/wind', '/pressure']) {
      for (const layout of LAYOUTS) {
        const marks = marksOf(route, layout), middle = marks[marks.length >> 1].at.position;
        expect(marks.length).toBeGreaterThan(8);
        const xs = marks.map((mark) => mark.at.position[0] - middle[0]), ys = marks.map((mark) => mark.at.position[1] - middle[1]);
        const short = Math.min(...marks.map((mark) => mark.box[1]));
        let before = '';
        for (let frame = 0; frame < FRAMES; frame += 1) {
          const lights = tickLights(marks, frame / FRAMES, DAY);
          expect(lights.length).toBe(TICK_LIGHTS.points);
          expect(lights.length).toBeLessThanOrEqual(GLASS.innerMost);
          for (const light of lights) {
            // Inside the marks' own outline, and never farther from a mark than the widest gap between two (the quarters, where the ring's pointed marks stand).
            expect(light.at[0]).toBeGreaterThanOrEqual(Math.min(...xs) - 1e-9); expect(light.at[0]).toBeLessThanOrEqual(Math.max(...xs) + 1e-9);
            expect(light.at[1]).toBeGreaterThanOrEqual(Math.min(...ys) - 1e-9); expect(light.at[1]).toBeLessThanOrEqual(Math.max(...ys) + 1e-9);
            expect(light.radiusM).toBeCloseTo(short * TICK_LIGHTS.radius, 12);
            expect(light.amount).toBeCloseTo(TICK_LIGHTS.amount, 12);
          }
          const now = key(lights);
          expect(now).not.toBe(before);
          before = now;
        }
        expect(key(tickLights(marks, 1, DAY))).toBe(key(tickLights(marks, 0, DAY)));
      }
    }
  });
  it('a point passing a mark stands at that mark', () => {
    const marks = marksOf('/wind', 'desktop'), middle = marks[marks.length >> 1].at.position;
    for (const mark of [marks[0], marks[7], marks[marks.length - 1]]) {
      const deg = mark.values.deg as number, light = tickLights(marks, deg / 360, DAY).sort((a, b) => Math.hypot(a.at[0] - (mark.at.position[0] - middle[0]), a.at[1] - (mark.at.position[1] - middle[1])) - Math.hypot(b.at[0] - (mark.at.position[0] - middle[0]), b.at[1] - (mark.at.position[1] - middle[1])))[0];
      expect(light.at[0]).toBeCloseTo(mark.at.position[0] - middle[0], 9);
      expect(light.at[1]).toBeCloseTo(mark.at.position[1] - middle[1], 9);
    }
  });
  it('are held against the hour, lower by night, and none where there are no marks', () => {
    const marks = marksOf('/pressure', 'desktop');
    const day = tickLights(marks, 0.3, 40)[0].amount, night = tickLights(marks, 0.3, -30)[0].amount, untold = tickLights(marks, 0.3)[0].amount;
    expect(untold).toBe(day);
    expect(night).toBeLessThan(day);
    expect(night).toBeGreaterThan(0);
    expect(tickLights([], 0.3, DAY)).toEqual([]);
  });
});
