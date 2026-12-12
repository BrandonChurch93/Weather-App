// TONIGHT'S TRAVELLING BEAD (kit/spec/MOTION.md 7.3, Leading: "A soft bead of light travels inside the tube from the left end to the
// right end, the way the night runs, once per loop. Each hour sculpture catches a `glint` as the bead passes under it"; Tests: "The
// bead passes sculpture number i of n at loop position i ÷ n within one frame"; Reduced motion: "The bead becomes a glow resting at
// the hour now, swelling once per loop"). Settings: RIBBON.bead (src/world/stage/settings.ts). The hours and the tube are read from
// the staged frame, never typed.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { GLASS } from '../src/world/glass/settings';
import { MOTION } from '../src/world/shared/motion';
import { tonightGlint } from '../src/world/small/motion';
import { TONIGHT_GLINT, TONIGHT_HOURS_PART } from '../src/world/small/settings';
import { exposureOf } from '../src/world/sky/air';
import { OWN_LIGHT } from '../src/world/small/settings';
import { ribbonBead, ribbonBeadAt, ribbonGlow, ribbonHeightAt, ribbonLightsAt } from '../src/world/stage';
import { RIBBON } from '../src/world/stage/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
type Layout = 'desktop' | 'ipad' | 'iphone';
const LAYOUTS: readonly Layout[] = ['desktop', 'ipad', 'iphone'];
function staged(layout: Layout): WorldFrame {
  const size = config.sizes[layout];
  const values = { get: (name: string) => (/^hour\[(\d+)\]\.icon$/.test(name) ? { raw: 'I06' } : undefined), count: () => 0, ids: () => [] };
  return stageFrame({ address: parseAddress('/tonight', config), format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null }, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 }, values: values as never, config } as never);
}
const of = (frame: WorldFrame, part: string): WorldObject[] => frame.objects.filter((object) => object.part === part);
const x = (object: WorldObject): number => object.at.position[0];

describe('Tonight\'s travelling bead: where it stands', () => {
  it('names the part the small icons draw the hours by', () => {
    expect(RIBBON.bead.hours).toBe(TONIGHT_HOURS_PART);
  });
  it('passes hour i of n at loop position i ÷ n, on the three layouts, the instant the hour\'s glint is whole (MOTION 7.3, Tests)', () => {
    for (const layout of LAYOUTS) {
      const frame = staged(layout), pieces = of(frame, RIBBON.part), hours = of(frame, TONIGHT_HOURS_PART), n = hours.length;
      expect(n, layout).toBeGreaterThan(1);
      hours.forEach((hour, i) => {
        const [light] = ribbonBead(pieces, hours, i / n);
        expect(light!.at[0] + x(pieces[pieces.length >> 1]!), `${layout} ${i}`).toBeCloseTo(x(hour), 9);
        expect(Number(hour.values.phase), `${layout} ${i}`).toBeCloseTo(i / n, 12);
        expect(tonightGlint((i / n) * MOTION.loopBars, i / n, TONIGHT_GLINT.riseBeats, TONIGHT_GLINT.fadeBeats), `${layout} ${i}`).toBeCloseTo(1, 9);
      });
    }
  });
  it('runs east the whole way, from the tube\'s west end to its east end once a loop, and the loop closes', () => {
    const hours = [1, 2, 4, 7], west = -3, east = 12, n = hours.length, steps = 800;
    // From the instant it comes in at the west end (the middle of the last n-th of the loop) it only goes east, to the east end.
    const from = (n - 0.5) / n, run = Array.from({ length: steps }, (_, k) => ribbonBeadAt(hours, west, east, from + k / steps)!);
    expect(run[0]).toBeCloseTo(west, 9);
    for (let k = 1; k < steps; k++) expect(run[k]!).toBeGreaterThan(run[k - 1]!);
    expect(run[steps - 1]!).toBeLessThanOrEqual(east);
    expect(ribbonBeadAt(hours, west, east, from - 1e-9)!).toBeCloseTo(east, 6);
    expect(ribbonBeadAt(hours, west, east, 1)).toBe(ribbonBeadAt(hours, west, east, 0));
    expect(ribbonBeadAt(hours, west, east, 2.37)).toBeCloseTo(ribbonBeadAt(hours, west, east, 0.37)!, 9);
    expect(ribbonBeadAt([], west, east, 0.3)).toBeNull();
  });
  it('both ends of its run are out of the frame: the tube is cut by both side edges', () => {
    for (const layout of LAYOUTS) {
      const frame = staged(layout), pieces = of(frame, RIBBON.part), hours = of(frame, TONIGHT_HOURS_PART);
      expect(x(pieces[0]!), layout).toBeLessThan(x(hours[0]!));
      expect(x(pieces[pieces.length - 1]!), layout).toBeGreaterThan(x(hours[hours.length - 1]!));
    }
  });
});

describe('Tonight\'s travelling bead: the light', () => {
  it('is ONE light on the tube\'s own line, a soft ball no thinner than the tube, and with the gold no more than the dress takes', () => {
    for (const layout of LAYOUTS) {
      const frame = staged(layout), pieces = of(frame, RIBBON.part), hours = of(frame, TONIGHT_HOURS_PART), middle = pieces[pieces.length >> 1]!.at.position;
      for (const loop of [0, 0.13, 0.5, 0.77, 0.97]) {
        const lights = ribbonBead(pieces, hours, loop);
        expect(lights.length).toBe(1);
        const light = lights[0]!, tubeM = pieces[0]!.box[1] / 2;
        expect(Math.abs(light.at[1] + middle[1] - ribbonHeightAt(pieces, light.at[0] + middle[0])), `${layout} ${loop}`).toBeLessThan(tubeM / 2);
        expect(light.radiusM).toBeGreaterThanOrEqual(tubeM);
        expect(light.amount).toBe(RIBBON.bead.amount);
      }
      expect(RIBBON.glow.bands + 1).toBeLessThanOrEqual(GLASS.innerMost);
      expect(ribbonGlow(pieces, frame.objects.find((object) => object.part === RIBBON.glow.part), 0).length).toBeLessThanOrEqual(RIBBON.glow.bands);
    }
  });
  it('with reduced motion rests at the hour now and swells once a loop, never out (MOTION 7.3, Reduced motion)', () => {
    const frame = staged('desktop'), pieces = of(frame, RIBBON.part), hours = of(frame, TONIGHT_HOURS_PART), middle = pieces[pieces.length >> 1]!.at.position, R = RIBBON.bead.reduced;
    const run = Array.from({ length: 480 }, (_, k) => ribbonBead(pieces, hours, k / 480, true)[0]!);
    for (const light of run) expect(light.at[0] + middle[0]).toBeCloseTo(x(hours[0]!), 9);
    const amounts = run.map((light) => light.amount), mid = (Math.max(...amounts) + Math.min(...amounts)) / 2;
    expect(Math.min(...amounts)).toBeCloseTo(RIBBON.bead.amount * R.rest, 9);
    expect(Math.max(...amounts)).toBeCloseTo(RIBBON.bead.amount * (R.rest + R.swell), 9);
    expect(Math.min(...amounts)).toBeGreaterThan(0);
    expect(amounts.filter((a, k) => a > mid && amounts[(k + 479) % 480]! <= mid).length).toBe(1);
  });
  it('none with no hour and none with no tube', () => {
    const frame = staged('desktop');
    expect(ribbonBead(of(frame, RIBBON.part), [], 0.3)).toEqual([]);
    expect(ribbonBead([], of(frame, TONIGHT_HOURS_PART), 0.3)).toEqual([]);
  });
});

describe('the ribbon\'s own lights against the hour (the gold and the bead by night)', () => {
  const frame = staged('desktop'), lights = [...ribbonGlow(of(frame, RIBBON.part), of(frame, RIBBON.glow.part)[0], 0.3), ...ribbonBead(of(frame, RIBBON.part), of(frame, TONIGHT_HOURS_PART), 0.3)];
  it('are handed as they are at the fit\'s sun height and over it, and where no height is told: the showcase\'s dusk is as it was', () => {
    expect(lights.length).toBe(RIBBON.glow.bands + 1);
    for (const sunDeg of [OWN_LIGHT.fitSunDeg, 7.542951488274895, 20, 60, undefined, Number.NaN]) expect(ribbonLightsAt(lights, sunDeg)).toBe(lights);
  });
  it('fall as the picture\'s exposure rises under it: light times exposure is the fit\'s, never more, so the tube does not glare at night', () => {
    const fit = exposureOf(OWN_LIGHT.fitSunDeg);
    let last = 1;
    for (const sunDeg of [5, 0, -6, -12, -18, -40]) {
      const held = ribbonLightsAt(lights, sunDeg), share = held[0]!.amount / lights[0]!.amount;
      expect(share).toBeLessThanOrEqual(last + 1e-12); expect(share).toBeGreaterThan(0); last = share;
      held.forEach((light, n) => {
        expect(light.amount * exposureOf(sunDeg)).toBeCloseTo(lights[n]!.amount * fit, 9);
        // Nothing but the amount is touched: the place, the radius and the run along the tube are the dusk's.
        expect({ ...light, amount: 0 }).toEqual({ ...lights[n]!, amount: 0 });
      });
    }
    expect(last).toBeLessThan(1);
  });
});
