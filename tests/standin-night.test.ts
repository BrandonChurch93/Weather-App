// At night no stand-in burns (the lead's order of Dec 6, 2026, 12:44 AM MT): under the frame's exposure a stand-in's body is
// lifted by no more than `BODY_LIFT` allows, so it is never white and never over the glow's threshold. The proof in pixels is
// `tests/standin-type.mjs` by night.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { exposureOf } from '../src/world/sky';
import { standInSeen, standInStruck } from '../src/world/standin';
import { BODY_LIFT, OTHER_COLOUR, PART_COLOURS, STRIKE_COLOUR } from '../src/world/standin/settings';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
/** The sun's height at the showcase moment over Denver, degrees (MEASURED by `sunPosition`, Dec 6, 2026). */
const SHOWCASE_SUN_DEG = 7.54;
/** The least contrast white type is read at, as `tests/standin-type.mjs` has it. */
const READ_FLOOR = 3;
const linear = (v: number) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const channels = (hex: number) => [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255].map(linear);
const heights = Array.from({ length: 221 }, (_, i) => -20 + i * 0.5);
const lift = (deg: number) => standInSeen(deg, exposureOf(deg)) * exposureOf(deg);

describe('a stand-in under the night', () => {
  it('by day and at the showcase moment a body keeps its whole colour', () => {
    for (const deg of [SHOWCASE_SUN_DEG, 20, 45, 69, 90]) expect(standInSeen(deg, exposureOf(deg)), `${deg}`).toBe(1);
  });

  it('a body is lifted by no more than the most allowed, and by the night\'s share once the sun is well under', () => {
    for (const deg of heights) expect(lift(deg), `${deg}`).toBeLessThanOrEqual(BODY_LIFT.most + 1e-9);
    for (const deg of [-BODY_LIFT.fallDeg, -12, -18, -40]) expect(lift(deg), `${deg}`).toBeCloseTo(BODY_LIFT.night, 9);
  });

  it('the lift has no step as the sun goes down', () => {
    for (let i = 1; i < heights.length; i += 1) expect(Math.abs(lift(heights[i]) - lift(heights[i - 1])), `${heights[i]}`).toBeLessThan(0.05);
  });

  it('no part\'s colour reaches the glow\'s threshold at any hour', () => {
    const threshold = config.look.bloom.threshold;
    for (const hex of [...Object.values(PART_COLOURS), OTHER_COLOUR]) {
      const most = Math.max(...channels(hex));
      for (const deg of heights) expect(most * lift(deg), `${hex.toString(16)} at ${deg}`).toBeLessThan(threshold);
    }
  });

  it('a struck body is lit under the glow\'s threshold at any hour, and wholly by day', () => {
    const most = Math.max(...channels(STRIKE_COLOUR));
    for (const deg of heights) expect(most * standInStruck(exposureOf(deg)) * exposureOf(deg), `${deg}`).toBeLessThan(config.look.bloom.threshold);
    for (const deg of [SHOWCASE_SUN_DEG, 45, 90]) expect(standInStruck(exposureOf(deg)), `${deg}`).toBe(1);
  });

  it('in the night white type reads on every part\'s body before the tone curve', () => {
    for (const [part, hex] of Object.entries(PART_COLOURS)) {
      const [r, g, b] = channels(hex).map((c) => c * BODY_LIFT.night);
      const behind = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      expect(1.05 / (behind + 0.05), part).toBeGreaterThanOrEqual(READ_FLOOR);
    }
  });
});
