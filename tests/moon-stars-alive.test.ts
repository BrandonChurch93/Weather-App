// The Moon's stars ride the ball's hover and twinkle one at a time (src/world/small/moonstars.ts; kit/spec/MOTION.md 6.5).
import { describe, expect, it } from 'vitest';
import { BEATS_PER_BAR } from '../src/core/settings';
import { starShift, starTwinkle, twinkleFlare } from '../src/world/small/moonstars';
import { MOON_SHIFT, MOON_TWINKLE } from '../src/world/small/settings';

const T = MOON_TWINKLE, bars = (beat: number): number => beat / BEATS_PER_BAR, every = (T.scheduleBars * BEATS_PER_BAR) / T.perSchedule;

describe("the Moon's stars' twinkle", () => {
  it('stands on fixed beats, 4 a schedule, each 1 beat long', () => {
    expect(T.perSchedule).toBe(4);
    expect(T.beats).toBe(1);
    let starts = 0;
    for (let k = 0; k < T.perSchedule; k += 1) {
      const from = T.atBeat + k * every;
      expect(starTwinkle(bars(from - 0.01), k % 3, 3)).toBe(0);
      expect(starTwinkle(bars(from + T.beats / 2), k % 3, 3)).toBeCloseTo(1, 9);
      expect(starTwinkle(bars(from + T.beats + 0.01), k % 3, 3)).toBe(0);
      starts += 1;
    }
    expect(starts).toBe(4);
  });

  it('lights one star at a time, the stars in turn', () => {
    for (const count of [3, 4]) {
      for (let beat = 0; beat < 64; beat += 0.25) {
        const lit = Array.from({ length: count }, (_, index) => starTwinkle(bars(beat), index, count)).filter((level) => level > 0);
        expect(lit.length).toBeLessThanOrEqual(1);
      }
      const order = Array.from({ length: count * 2 }, (_, k) => Array.from({ length: count }, (_, index) => starTwinkle(bars(T.atBeat + k * every + T.beats / 2), index, count)).findIndex((level) => level > 0));
      expect(order).toEqual(Array.from({ length: count * 2 }, (_, k) => k % count));
    }
  });

  it('rises and falls smoothly from none to none', () => {
    const at = (share: number): number => starTwinkle(bars(T.atBeat + share * T.beats), 0, 3);
    expect(at(0)).toBe(0);
    expect(at(0.25)).toBeCloseTo(0.5, 9);
    expect(at(0.75)).toBeCloseTo(0.5, 9);
    for (let k = 1; k <= 12; k += 1) expect(Math.abs(at(k / 24) - at((k - 1) / 24))).toBeLessThan(0.14);
  });

  it('is gone under reduced motion', () => {
    for (let beat = 0; beat < 40; beat += 0.25) expect(starTwinkle(bars(beat), 0, 1, true)).toBe(0);
  });

  it('adds a light round the heart only while it twinkles', () => {
    expect(twinkleFlare(0.05, 0)).toEqual([]);
    const [flare] = twinkleFlare(0.05, 1);
    expect(flare.at).toEqual([0, 0, 0]);
    expect(flare.radiusM).toBeCloseTo(0.05 * T.radius, 12);
    expect(flare.amount).toBeCloseTo(T.amount, 12);
  });
});

describe("the Moon's stars' shift as the ball turns", () => {
  const W = 0.4, FRAMES = 480, of = (index: number, count: number, frame: number) => starShift(index, count, frame / FRAMES, W);
  it('is once a loop, a quarter loop behind the hover, and closes with the loop', () => {
    expect(MOON_SHIFT.deg).toBe(2); expect(MOON_SHIFT.behind).toBe(0.25);
    for (const index of [0, 1, 2]) {
      // No turn a quarter loop in (the hover's top), the most a half loop in and the other way at the loop's start.
      expect(of(index, 3, FRAMES / 4)).toBeCloseTo(0, 12);
      expect(of(index, 3, FRAMES / 2)).toBeCloseTo(-of(index, 3, 0), 12);
      expect(of(index, 3, FRAMES + 37)).toBeCloseTo(of(index, 3, 37), 12);
      // By its depth times the sine of 2 degrees at the most.
      const depth = W * (MOON_SHIFT.depth[0] + ((MOON_SHIFT.depth[1] - MOON_SHIFT.depth[0]) * index) / 2);
      expect(of(index, 3, FRAMES / 2)).toBeCloseTo(depth * Math.sin((2 * Math.PI) / 180), 12);
    }
  });

  it('moves the stars against each other: the first and the last opposite ways, never by a jump', () => {
    for (const count of [3, 4]) {
      expect(Math.sign(of(0, count, FRAMES / 2))).toBe(-Math.sign(of(count - 1, count, FRAMES / 2)));
      const gaps = Array.from({ length: FRAMES }, (_, frame) => of(count - 1, count, frame) - of(0, count, frame));
      expect(Math.max(...gaps) - Math.min(...gaps)).toBeGreaterThan(W * 0.015);
      for (let frame = 1; frame < FRAMES; frame += 1) expect(Math.abs(gaps[frame] - gaps[frame - 1])).toBeLessThan(W * 0.001);
    }
  });

  it('is none with reduced motion (Moon: no turn), and a lone star stands at the middle depth', () => {
    for (const index of [0, 1, 2]) expect(starShift(index, 3, 0.5, W, true)).toBe(0);
    expect(starShift(0, 1, 0.5, W)).toBeCloseTo(W * ((MOON_SHIFT.depth[0] + MOON_SHIFT.depth[1]) / 2) * Math.sin((2 * Math.PI) / 180), 12);
  });
});
