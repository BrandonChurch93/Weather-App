// The blizzard's two events on the open driving snow (kit/spec/MOTION.md 3.10): "gust, speed x 1.4 ... for 3 beats";
// "lull, speed x 0.6 for 4 beats"; under reduced motion "no gust". A first form: the speed alone, by one smooth wave
// that adds no travel in all, so no fleck jumps when an event ends or the loop turns.
import { describe, expect, it } from 'vitest';
import { KIND_EVENT_LINES } from '../src/motion/eventLines';
import { MOTION } from '../src/world/shared/motion';
import { SNOW } from '../src/world/weather/settings';
import { buildFlakes, flakeAt, snowWind, type SnowBox } from '../src/world/weather/snow';

const LOOP_S = 8, S = 0.5;
const flakes = buildFlakes(7, LOOP_S);
const box: SnowBox = { x: 0, z: 0, w: 3.6, d: 0.3, top: 1.2 };
const air = { across: 1, windMph: 38, driving: true };
const at = (bars: number, reducedMotion = false) => ({ bars, loopSeconds: LOOP_S, beatsPerBar: MOTION.beatsPerBar, loopBars: MOTION.loopBars, reducedMotion });
const barsOf = (beats: number): number => beats / MOTION.beatsPerBar;
const gust = (startBars: number) => ({ name: SNOW.gust.name, startBars });
const lull = (startBars: number) => ({ name: SNOW.lull.name, startBars });

describe('the blizzard\'s gust and lull on the driving snow', () => {
  it('names the kit\'s numbers and the motion\'s own lines', () => {
    expect(SNOW.gust).toEqual({ name: 'gust', speedK: 1.4, beats: 3 });
    expect(SNOW.lull).toEqual({ name: 'lull', speedK: 0.6, beats: 4 });
    const lines = KIND_EVENT_LINES.blizzard!;
    expect(lines.find((line) => line.name === 'gust')!.lengthBeats).toBe(SNOW.gust.beats);
    expect(lines.find((line) => line.name === 'lull')!.lengthBeats).toBe(SNOW.lull.beats);
  });

  it('is nothing with no event, before one, after one, while one waits, and under reduced motion', () => {
    expect(snowWind(undefined, at(1))).toBeUndefined();
    expect(snowWind([], at(1))).toBeUndefined();
    expect(snowWind([gust(2)], at(1.9))).toBeUndefined();
    expect(snowWind([gust(2)], at(2 + barsOf(SNOW.gust.beats)))).toBeUndefined();
    expect(snowWind([{ ...gust(2), waiting: true }], at(2.2))).toBeUndefined();
    expect(snowWind([gust(2)], at(2.2, true))).toBeUndefined();
    expect(snowWind([{ name: 'sheet', startBars: 2 }], at(2.2))).toBeUndefined();
  });

  it('reaches the event\'s speed at its middle and the stream\'s own at both ends', () => {
    const g = snowWind([gust(2)], at(2 + barsOf(SNOW.gust.beats / 2)))!, l = snowWind([lull(2)], at(2 + barsOf(SNOW.lull.beats / 2)))!;
    expect(g.speedK).toBeCloseTo(SNOW.gust.speedK, 9); expect(l.speedK).toBeCloseTo(SNOW.lull.speedK, 9);
    for (const share of [1e-4, 1 - 1e-4]) {
      const now = snowWind([gust(2)], at(2 + barsOf(SNOW.gust.beats * share)))!;
      expect(now.speedK).toBeCloseTo(1, 5); expect(Math.abs(now.aheadS)).toBeLessThan(1e-6);
    }
    // Both at once add.
    const both = snowWind([gust(2), lull(2)], at(2 + barsOf(1.5)))!;
    expect(both.speedK).toBeCloseTo(g.speedK + snowWind([lull(2)], at(2 + barsOf(1.5)))!.speedK - 1, 9);
  });

  it('is ahead by just what its speed has added, and by nothing in all', () => {
    const beatS = LOOP_S / (MOTION.loopBars * MOTION.beatsPerBar), steps = 3000;
    let sum = 0, most = 0;
    for (let i = 0; i < steps; i++) {
      const now = snowWind([gust(2)], at(2 + barsOf((SNOW.gust.beats * (i + 0.5)) / steps)))!;
      sum += (now.speedK - 1) * ((SNOW.gust.beats * beatS) / steps);
      most = Math.max(most, Math.abs(now.aheadS));
      if (i % 500 === 250) expect(snowWind([gust(2)], at(2 + barsOf((SNOW.gust.beats * (i + 1)) / steps)))!.aheadS).toBeCloseTo(sum, 5);
    }
    expect(Math.abs(sum)).toBeLessThan(1e-6);
    expect(most).toBeGreaterThan(0.05); // it does move the stream
  });

  it('moves no fleck in one frame: at the event\'s two ends and where the loop turns', () => {
    const frameBars = 1 / (MOTION.beatsPerBar * 60 * (LOOP_S / (MOTION.loopBars * MOTION.beatsPerBar)));
    const loopOf = (bars: number): number => (((bars / MOTION.loopBars) % 1) + 1) % 1;
    const place = (flake: (typeof flakes)[number], bars: number, events: readonly { name: string; startBars: number }[]) => flakeAt(flake, loopOf(bars), LOOP_S, box, { ...air, wind: snowWind(events, at(bars)) }, S);
    // A gust that runs across the loop's turn (the loop is MOTION.loopBars bars).
    const start = MOTION.loopBars - barsOf(1), events = [gust(start)], end = start + barsOf(SNOW.gust.beats);
    for (const flake of flakes.slice(0, 60)) {
      for (const bars of [start, end - frameBars, MOTION.loopBars - frameBars, start + barsOf(1.5)]) {
        const a = place(flake, bars, events), b = place(flake, bars + frameBars, events), calm = place(flake, bars, []), calmNext = place(flake, bars + frameBars, []);
        // With the event a frame's step along the wind is the calm step times the speed at the most (the box has no eye: its own width).
        const along = (to: number, from: number): number => (((to - from) % box.w) + box.w) % box.w;
        expect(along(b.x, a.x), `flake at ${bars}`).toBeLessThan(along(calmNext.x, calm.x) * (SNOW.gust.speedK + 0.01) + 1e-9);
        expect(along(b.x, a.x)).toBeGreaterThan(along(calmNext.x, calm.x) * 0.7);
      }
      // At the event's ends the fleck is where it would have been.
      for (const bars of [start + 1e-7, end - 1e-7]) {
        const a = place(flake, bars, events), calm = place(flake, bars, []);
        expect(a.x).toBeCloseTo(calm.x, 4); expect(a.y).toBeCloseTo(calm.y, 4); expect(a.z).toBeCloseTo(calm.z, 4);
      }
    }
  });

  it('lengthens the dash by the speed, and leaves the boxed and the falling snow alone', () => {
    const wind = snowWind([gust(2)], at(2 + barsOf(1.5)))!, flake = flakes[3]!;
    const calm = flakeAt(flake, 0.3, LOOP_S, box, air, S), gusted = flakeAt(flake, 0.3, LOOP_S, box, { ...air, wind }, S);
    expect(gusted.speedMS).toBeCloseTo(calm.speedMS * SNOW.gust.speedK, 9);
    expect(gusted.falls).toBe(calm.falls);
    const here: SnowBox = { ...box, w: 0.444, h: 0.2 };
    expect(flakeAt(flake, 0.3, LOOP_S, here, { ...air, wind }, S, false, true)).toEqual(flakeAt(flake, 0.3, LOOP_S, here, air, S, false, true));
    const still = { across: 0, windMph: 0, driving: false };
    expect(flakeAt(flake, 0.3, LOOP_S, box, { ...still, wind }, S)).toEqual(flakeAt(flake, 0.3, LOOP_S, box, still, S));
  });
});
