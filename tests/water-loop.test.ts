// water-loop (kit/03-METHOD.md part 3; kit/spec/MOTION.md 2.2): the open sea repeats exactly after 2 bars and not
// sooner. Each train and each group takes a whole number of turns in the loop; the trains' numbers share no factor;
// each train runs at the physical speed times S, to the nearest whole turn.
// The default case is the sum the shader draws, worked in numbers. The drawn case (two frames a loop apart, the
// sea's pixels alone) is not written yet: the frame's grain and the rain change between those frames.
import { describe, expect, it } from 'vitest';
import config from '../config/showcase.json';
import { MOTION } from '../src/world/shared/motion';
import { slopeAt, waveTrains } from '../src/world/water/trains';

const LOOP_S = MOTION.loopBars * MOTION.beatsPerBar * config.motion.liveBeatSeconds;
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const PLACES: Array<[number, number]> = [[0, 0], [0.13, -0.41], [-0.7, -1.3], [2.1, -6.5], [-0.031, 0.02]];

describe('water-loop', () => {
  const trains = waveTrains((118 * Math.PI) / 180, LOOP_S, config.seed, MOTION.g, MOTION.S);

  it('every train and every group takes a whole number of turns, and the trains\' numbers share no factor', () => {
    for (const t of trains) { expect(Number.isInteger(t.turns)).toBe(true); expect(t.turns).toBeGreaterThanOrEqual(1); expect(Number.isInteger(t.groupTurns)).toBe(true); }
    expect(trains.map((t) => t.turns).reduce(gcd)).toBe(1);
  });

  it('the sea is the same after one loop, and after three', () => {
    for (const [x, z] of PLACES) for (const at of [0, 0.25, 0.6180339]) {
      const a = slopeAt(trains, x, z, at);
      for (const loops of [1, 3]) { const b = slopeAt(trains, x, z, at + loops); expect(b[0]).toBeCloseTo(a[0], 9); expect(b[1]).toBeCloseTo(a[1], 9); }
    }
  });

  it('it does not close sooner: at a half, a third and a fifth of the loop the sea is another sea', () => {
    for (const part of [1 / 2, 1 / 3, 1 / 5]) {
      let differs = 0;
      for (const [x, z] of PLACES) { const a = slopeAt(trains, x, z, 0), b = slopeAt(trains, x, z, part); differs = Math.max(differs, Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])); }
      expect(differs).toBeGreaterThan(1e-4);
    }
  });

  it('each train runs at the physical speed times S, to the nearest whole turn', () => {
    for (const t of trains) {
      const k = (2 * Math.PI) / t.lengthM;
      const turns = (LOOP_S * MOTION.S * Math.sqrt(MOTION.g * k + 7.3e-5 * k * k * k)) / (2 * Math.PI);
      expect(Math.abs(t.turns - turns)).toBeLessThanOrEqual(1.5); // half a turn of rounding, one more where a common factor was broken
    }
  });
});
