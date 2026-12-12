// THE WIND SCREEN'S `gust` (kit/spec/MOTION.md 6.1, Loop and events: "`gust`: 2 per schedule when gusts are at least 1.5 times the wind, else none;
// 2 beats; the streams gain exactly one extra pass and the swing doubles"; Reduced motion: "No `gust`"). Held here: the rule
// (src/scenes/wind/gust.ts, WIND_GUST), the Wind scene's arrow and figure by it, and the streams' light pushed on by it.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { BEATS_PER_BAR } from '../src/core/settings';
import { SCHEDULE_BARS } from '../src/motion/settings';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { WIND_GUST } from '../src/scenes/instruments.settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { gustPush, gustSwing, windGusts, windGustShare } from '../src/scenes/wind/gust';
import { arrowSwingDeg } from '../src/scenes/wind/swing';
import { WIND_STREAM } from '../src/world/small/settings';
import { streamLights, streamShare } from '../src/world/small/windstream';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
type Wind = { deg: number | null; mph: number | null; gust: number | null };
const SHOWCASE: Wind = { deg: 270, mph: 9, gust: 17 };
const SCHEDULE_BEATS = SCHEDULE_BARS * BEATS_PER_BAR, PER_BEAT = 60;

function windOf(layout: Layout, wind: Wind, motionBars: number, reducedMotion = false) {
  const address = parseAddress('/wind', config);
  const raw: Record<string, number | null> = { 'wind.deg': wind.deg, 'wind.speed': wind.mph, 'wind.gust': wind.gust };
  const values = { get: (name: string) => (raw[name] === null || raw[name] === undefined ? undefined : { raw: raw[name] }), ids: () => [], count: () => 0 } as unknown as SceneValues;
  const frame = stageFrame({ address, format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null }, motionBars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values, config, reducedMotion } as Parameters<typeof stageFrame>[0]);
  const find = (id: string) => frame.objects.find((object) => object.id === id)!;
  return { shaft: find('wind.arrow'), figure: find('wind.figure') };
}
const drawnDeg = (object: { at: { rotation?: readonly number[] } }): number => -(object.at.rotation?.[2] ?? 0);

describe("the Wind screen's gust", () => {
  it('fires only when the gusts are at least 1.5 times the wind', () => {
    expect(WIND_GUST.ratio).toBe(1.5);
    expect(windGusts(9, 17)).toBe(true);
    expect(windGusts(10, 15)).toBe(true);
    expect(windGusts(10, 14.9)).toBe(false);
    expect(windGusts(9, null)).toBe(false);
    expect(windGusts(null, 17)).toBe(false);
    expect(windGusts(0, 0)).toBe(false);
    for (let beat = 0; beat < SCHEDULE_BEATS; beat += 0.25) expect(windGustShare(10, 14, beat / BEATS_PER_BAR)).toBeNull();
  });
  it('2 per schedule, 2 beats each, evenly apart, none in the first loop, the same every schedule', () => {
    expect(WIND_GUST.perSchedule).toBe(2);
    expect(WIND_GUST.beats).toBe(2);
    expect(WIND_GUST.scheduleBars).toBe(SCHEDULE_BARS);
    let starts = 0, running = 0, was: number | null = null;
    const startBeats: number[] = [];
    for (let tick = 0; tick < SCHEDULE_BEATS * PER_BEAT; tick += 1) {
      const beat = tick / PER_BEAT, share = windGustShare(9, 17, beat / BEATS_PER_BAR);
      if (share !== null) { running += 1; expect(share).toBeGreaterThanOrEqual(0); expect(share).toBeLessThan(1); if (was === null) { starts += 1; startBeats.push(beat); } else expect(share).toBeGreaterThan(was); }
      expect(windGustShare(9, 17, (beat + SCHEDULE_BEATS) / BEATS_PER_BAR) === null).toBe(share === null);
      was = share;
    }
    expect(starts).toBe(2);
    expect(running).toBe(2 * WIND_GUST.beats * PER_BEAT);
    expect(startBeats[1] - startBeats[0]).toBe(SCHEDULE_BEATS / 2);
    expect(startBeats[0]).toBeGreaterThanOrEqual(2 * BEATS_PER_BAR); // not in the first loop (2 bars) after the page opens
    expect(Number.isInteger(startBeats[0])).toBe(true); // on a whole beat
  });
  it('none with reduced motion', () => {
    for (let beat = 0; beat < SCHEDULE_BEATS; beat += 0.25) expect(windGustShare(9, 17, beat / BEATS_PER_BAR, true)).toBeNull();
    const at = (WIND_GUST.atBeat + 1) / BEATS_PER_BAR;
    expect(windOf('desktop', SHOWCASE, at, true).figure.values?.gustPush).toBe(0);
    expect(drawnDeg(windOf('desktop', SHOWCASE, at, true).shaft)).toBe(90);
  });
  it('the swing doubles through a gust and is as ever at its two ends and outside it', () => {
    expect(WIND_GUST.swing).toBe(2);
    expect(gustSwing(null)).toBe(1);
    expect(gustSwing(0)).toBe(1);
    expect(gustSwing(0.5)).toBe(2);
    expect(gustSwing(1)).toBe(1);
    let before = 1;
    for (let k = 1; k <= 100; k += 1) { const now = gustSwing(k / 100); expect(Math.abs(now - before)).toBeLessThan(0.08); expect(now).toBeGreaterThanOrEqual(1); expect(now).toBeLessThanOrEqual(2); before = now; }
    for (const layout of LAYOUTS) {
      // Through the gust's middle the staged arrow stands twice as far off its heading as the plain swing says; a beat before the gust, as far.
      const mid = (WIND_GUST.atBeat + WIND_GUST.beats / 2) / BEATS_PER_BAR, plain = arrowSwingDeg(9, 17, mid);
      expect(Math.abs(plain)).toBeGreaterThan(1);
      expect(drawnDeg(windOf(layout, SHOWCASE, mid).shaft) - 90).toBeCloseTo(2 * plain, 6);
      const early = (WIND_GUST.atBeat - 1) / BEATS_PER_BAR;
      expect(drawnDeg(windOf(layout, SHOWCASE, early).shaft) - 90).toBeCloseTo(arrowSwingDeg(9, 17, early), 6);
      // A wind that does not gust enough: never wider.
      expect(drawnDeg(windOf(layout, { deg: 270, mph: 10, gust: 14 }, mid).shaft) - 90).toBeCloseTo(arrowSwingDeg(10, 14, mid), 6);
      // No jump from frame to frame through a gust.
      let last = drawnDeg(windOf(layout, SHOWCASE, (WIND_GUST.atBeat - 0.5) / BEATS_PER_BAR).shaft);
      for (let tick = 1; tick <= 3 * PER_BEAT; tick += 1) { const now = drawnDeg(windOf(layout, SHOWCASE, (WIND_GUST.atBeat - 0.5 + tick / PER_BEAT) / BEATS_PER_BAR).shaft); expect(Math.abs(now - last)).toBeLessThan(1.2); last = now; }
    }
  });
  it('the streams gain exactly one extra pass: the light is pushed on by one pass over the gust, and a whole pass on is the same picture', () => {
    expect(gustPush(null)).toBe(0);
    expect(gustPush(0)).toBe(0);
    expect(gustPush(1)).toBe(1);
    let before = 0;
    for (let k = 1; k <= 100; k += 1) { const now = gustPush(k / 100); expect(now).toBeGreaterThan(before); before = now; }
    // One pass on: each light stands where the next one stood.
    for (let stream = 0; stream < 3; stream += 1) for (const loop of [0, 0.13, 0.5, 0.77]) expect(streamShare(stream, 0, 4, loop, 1)).toBeCloseTo(streamShare(stream, 1, 4, loop, 0), 12);
    const key = (lights: ReturnType<typeof streamLights>): string => lights.map((l) => [...l.at, l.amount].map((n) => n.toFixed(7)).join(',')).sort().join(';');
    expect(key(streamLights(1, 9, 0.3, false, 30, 1))).toBe(key(streamLights(1, 9, 0.3, false, 30, 0)));
    expect(key(streamLights(1, 9, 0.3, false, 30, 0.5))).not.toBe(key(streamLights(1, 9, 0.3, false, 30, 0)));
    expect(key(streamLights(1, 9, 0.3, false, 30, null))).toBe(key(streamLights(1, 9, 0.3, false, 30)));
    expect(key(streamLights(1, 9, 0.3, true, 30, 0.5))).toBe(key(streamLights(1, 9, 0.3, true, 30)));
    expect(streamLights(1, 9, 0.3, false, 30, 0.5).length).toBe(3 * WIND_STREAM.each);
    // The staged figure carries the push: none before, between through, none after (the picture then is as if no gust had been).
    for (const layout of LAYOUTS) {
      const push = (beat: number) => windOf(layout, SHOWCASE, beat / BEATS_PER_BAR).figure.values?.gustPush as number;
      expect(push(WIND_GUST.atBeat - 0.01)).toBe(0);
      expect(push(WIND_GUST.atBeat + WIND_GUST.beats / 2)).toBeCloseTo(0.5, 9);
      expect(push(WIND_GUST.atBeat + WIND_GUST.beats - 0.001)).toBeGreaterThan(0.99);
      expect(push(WIND_GUST.atBeat + WIND_GUST.beats)).toBe(0);
      expect(windOf(layout, { deg: 270, mph: 10, gust: 14 }, (WIND_GUST.atBeat + 1) / BEATS_PER_BAR).figure.values?.gustPush).toBe(0);
    }
  });
});
