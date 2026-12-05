// no-sine (kit/03-METHOD.md part 3; kit/spec/MOTION.md 2.2): no single wave carries more than 20% of the slope's
// energy; at least five trains, spread 20 to 35 degrees either side of the wind. Read from the list the sea is drawn from.
import { describe, expect, it } from 'vitest';
import config from '../config/showcase.json';
import { MOTION } from '../src/world/shared/motion';
import { WATER } from '../src/world/water/settings';
import { slopeShares, waveTrains } from '../src/world/water/trains';

const LOOP_S = MOTION.loopBars * MOTION.beatsPerBar * config.motion.liveBeatSeconds;
const WIND_TO = [0, 118, 200, 305]; // degrees from the view's axis: the showcase's own (118) and three more

describe('no-sine', () => {
  it('each layout\'s own list (its fall and its longest wave, WATER.swellM) keeps the law', () => {
    const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) for (const deg of WIND_TO) {
      const trains = waveTrains((deg * Math.PI) / 180, LOOP_S, config.seed, MOTION.g, MOTION.S, WATER.slopeFall[layout], [WATER.swellM[layout], ...WATER.longestM.slice(1)]);
      expect(Math.max(...slopeShares(trains))).toBeLessThanOrEqual(WATER.mostShare);
      const off = trains.map((t) => { const b = (Math.atan2(t.kx, -t.kz) * 180) / Math.PI - deg; return ((b + 540) % 360) - 180; });
      const inBand = off.filter((b) => Math.abs(b) >= WATER.spreadDeg[0] - 1e-6 && Math.abs(b) <= WATER.spreadDeg[1] + 1e-6);
      expect(inBand.filter((b) => b > 0).length).toBeGreaterThanOrEqual(5);
      expect(inBand.filter((b) => b < 0).length).toBeGreaterThanOrEqual(5);
      expect(off.every((b) => Math.abs(b) <= WATER.spreadDeg[1] + 1e-6)).toBe(true);
      expect(trains.map((t) => t.turns).reduce(gcd)).toBe(1);
      expect(trains.every((t) => Number.isInteger(t.turns) && t.turns >= 1)).toBe(true);
      expect(new Set(trains.map((t) => t.lengthM.toFixed(6))).size).toBe(trains.length);
      expect(Math.max(...trains.map((t) => t.lengthM))).toBeLessThanOrEqual(WATER.swellM[layout] + 1e-9);
    }
  });

  it('no train carries more than the allowed share of the slope\'s energy', () => {
    // Each layout's own fall of slope with length (WATER.slopeFall, D187).
    for (const fall of Object.values(WATER.slopeFall)) for (const deg of WIND_TO) {
      const shares = slopeShares(waveTrains((deg * Math.PI) / 180, LOOP_S, config.seed, MOTION.g, MOTION.S, fall));
      expect(Math.max(...shares)).toBeLessThanOrEqual(WATER.mostShare);
      expect(shares.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
    }
  });

  it('at least five trains stand 20 to 35 degrees off the wind, on both sides of it', () => {
    for (const deg of WIND_TO) {
      const trains = waveTrains((deg * Math.PI) / 180, LOOP_S, config.seed, MOTION.g, MOTION.S);
      const off = trains.map((t) => { const a = (Math.atan2(t.kx, -t.kz) * 180) / Math.PI - deg; return ((a + 540) % 360) - 180; });
      const inBand = off.filter((a) => Math.abs(a) >= WATER.spreadDeg[0] - 1e-6 && Math.abs(a) <= WATER.spreadDeg[1] + 1e-6);
      expect(inBand.length).toBeGreaterThanOrEqual(5);
      expect(inBand.some((a) => a > 0) && inBand.some((a) => a < 0)).toBe(true);
      expect(off.every((a) => Math.abs(a) <= WATER.spreadDeg[1] + 1e-6)).toBe(true);
    }
  });

  it('the trains are not equal waves: no two share a length, and short ripples ride on long waves', () => {
    const trains = waveTrains(0, LOOP_S, config.seed, MOTION.g, MOTION.S);
    const lengths = trains.map((t) => t.lengthM);
    expect(new Set(lengths.map((l) => l.toFixed(6))).size).toBe(trains.length);
    // The longest stands on the tile's lattice, so it is the kit's 0.40 m or a little under it, never over.
    expect(Math.max(...lengths)).toBeLessThanOrEqual(WATER.longestM[0] + 1e-9);
    expect(Math.max(...lengths)).toBeGreaterThan(WATER.longestM[0] * 0.85);
    expect(Math.min(...lengths)).toBeLessThan(WATER.longestM[0] / 10);
    expect(trains.length).toBe(WATER.trains);
  });
});
