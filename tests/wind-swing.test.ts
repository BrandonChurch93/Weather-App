// THE WIND ARROW'S SWING (kit/spec/MOTION.md 6.1, Supporting, Numbers and data, Reduced motion and Tests: "The arrow's mean heading over
// one loop equals wind direction plus 180 degrees within 1 degree"). Held here: the rule (src/scenes/wind/swing.ts, ARROW_SWING) and the
// Wind scene's two arrow boxes by it.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { ARROW_SWING } from '../src/scenes/instruments.settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { arrowSwingDeg, arrowSwingWideDeg } from '../src/scenes/wind/swing';
import { MOTION } from '../src/world/shared/motion';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const FRAMES = 480, LOOP_BARS = MOTION.loopBars;
type Wind = { deg: number | null; mph: number | null; gust: number | null };
const SHOWCASE: Wind = { deg: 270, mph: 9, gust: 17 };

function arrowOf(layout: Layout, wind: Wind, motionBars: number, reducedMotion = false) {
  const address = parseAddress('/wind', config);
  const raw: Record<string, number | null> = { 'wind.deg': wind.deg, 'wind.speed': wind.mph, 'wind.gust': wind.gust };
  const values = { get: (name: string) => (raw[name] === null || raw[name] === undefined ? undefined : { raw: raw[name] }), ids: () => [], count: () => 0 } as unknown as SceneValues;
  const frame = stageFrame({ address, format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null }, motionBars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values, config, reducedMotion } as Parameters<typeof stageFrame>[0]);
  const find = (id: string) => frame.objects.find((object) => object.id === id)!;
  return { shaft: find('wind.arrow'), head: find('wind.arrow.head') };
}
/** The heading a box is drawn at, degrees east of north: its turn about the sight, the other way. */
const drawnDeg = (object: { at: { rotation?: readonly number[] } }): number => -(object.at.rotation?.[2] ?? 0);

describe("the Wind arrow's swing", () => {
  it('is as wide as the kit says: 2 degrees and half a degree for each mph the gusts are over the wind', () => {
    expect(arrowSwingWideDeg(9, 17)).toBe(6);
    expect(arrowSwingWideDeg(9, 9)).toBe(2);
    expect(arrowSwingWideDeg(9, 4)).toBe(2); // gusts under the wind add nothing
    expect(arrowSwingWideDeg(0, 0)).toBe(2);
    expect(arrowSwingWideDeg(null, undefined)).toBe(2);
    expect(arrowSwingWideDeg(40, 90)).toBe(ARROW_SWING.mostDeg);
    expect(ARROW_SWING.mostDeg).toBeGreaterThanOrEqual(6);
  });
  it('goes there and back once every 4 beats, a whole count a loop, and closes with the loop', () => {
    expect(ARROW_SWING.beats).toBe(4);
    let ups = 0, most = 0, least = 0, was = arrowSwingDeg(9, 17, 0);
    for (let frame = 1; frame <= FRAMES; frame += 1) {
      const now = arrowSwingDeg(9, 17, (frame / FRAMES) * LOOP_BARS);
      if (was < 3 && now >= 3) ups += 1; // each swing passes half its width on the way out once
      most = Math.max(most, now); least = Math.min(least, now); was = now;
    }
    expect(ups).toBe((LOOP_BARS * MOTION.beatsPerBar) / ARROW_SWING.beats);
    expect(most).toBeCloseTo(6, 6);
    expect(least).toBeCloseTo(-6, 6);
    expect(arrowSwingDeg(9, 17, LOOP_BARS)).toBeCloseTo(arrowSwingDeg(9, 17, 0), 9);
  });
  it('is nothing with reduced motion', () => {
    for (let frame = 0; frame < FRAMES; frame += 37) expect(arrowSwingDeg(9, 17, (frame / FRAMES) * LOOP_BARS, true)).toBe(0);
  });
  it("the staged arrow's mean heading over one loop is the wind's direction and half a turn, within 1 degree", () => {
    for (const layout of LAYOUTS) {
      for (const wind of [SHOWCASE, { deg: 45, mph: 22, gust: 41 }, { deg: 180, mph: 3, gust: null }]) {
        let sum = 0, widest = 0;
        const heading = ((wind.deg ?? 0) + 180) % 360;
        for (let frame = 0; frame < FRAMES; frame += 1) {
          const { shaft, head } = arrowOf(layout, wind, (frame / FRAMES) * LOOP_BARS);
          const off = drawnDeg(shaft) - heading;
          expect(drawnDeg(head)).toBe(drawnDeg(shaft));
          expect(shaft.values?.towardDeg).toBe(heading); // the heading the arrow is said by stays the wind's
          sum += off; widest = Math.max(widest, Math.abs(off));
        }
        expect(Math.abs(sum / FRAMES)).toBeLessThan(1);
        expect(widest).toBeCloseTo(arrowSwingWideDeg(wind.mph, wind.gust), 3);
      }
    }
  });
  it('turns the whole arrow about the hub: the head stays on the end of the shaft', () => {
    for (const layout of LAYOUTS) {
      const rest = arrowOf(layout, SHOWCASE, 0), far = Math.hypot(rest.head.at.position[0] - rest.shaft.at.position[0], rest.head.at.position[1] - rest.shaft.at.position[1]);
      for (const bars of [0.1, 0.25, 0.6, 0.75, 1.3]) {
        const { shaft, head } = arrowOf(layout, SHOWCASE, bars), dx = head.at.position[0] - shaft.at.position[0], dy = head.at.position[1] - shaft.at.position[1];
        expect(Math.hypot(dx, dy)).toBeCloseTo(far, 9);
        expect((Math.atan2(dx, dy) * 180) / Math.PI).toBeCloseTo(drawnDeg(shaft), 6);
      }
    }
  });
  it('stands steady with reduced motion and with no heading to swing about', () => {
    for (const bars of [0.25, 0.75, 1.1]) {
      expect(drawnDeg(arrowOf('desktop', SHOWCASE, bars, true).shaft)).toBe(90);
      expect(drawnDeg(arrowOf('desktop', { deg: null, mph: 9, gust: 17 }, bars).shaft)).toBe(0);
    }
    expect(drawnDeg(arrowOf('desktop', SHOWCASE, 0.25).shaft)).toBeCloseTo(96, 6);
  });
});
