// THE SUN UNDER THE WATER (the lead's row of Dec 12, 2026, 3:42 PM MT; kit/spec/MOTION.md 6.4: "Outside sunrise to sunset the sun
// rests just under the water at the nearer foot", "Passing sunset or sunrise, the sun sinks or rises through the water line";
// Tests: "At night the sun's centre is below the water line"). MEASURED on main d881decf, Desktop, the hour's move from 8:00 PM to
// 9:00 PM: the sun unformed where it stood and never met the water. Held here (src/scenes/sun/index.ts): at night the sun is
// staged whole under the line at the foot nearer in time; a polar night stages none; and through the hour's move across sunset
// or sunrise it is ONE object with no unform, easing down (or up) through the water line. The family's row is cut at the water.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import type { WorldFormat, WorldFrame, WorldObject } from '../src/core/frame';
import { hourMove, moveState } from '../src/motion/moves';
import { stageMove } from '../src/motion/stageMove';
import { stageFrame } from '../src/scenes';
import { ARCH_SUN_UNDER_SHARE } from '../src/scenes/instruments.settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { ARCH_SUN } from '../src/world/family/settings';
import { ARCH } from '../src/world/stage/settings';

const config = loadConfig();
const MOMENT = Date.parse(config.showcase.moment);
const HOUR_MS = 3_600_000;
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
/** Frames of the hour's move read, of its 240 at 60 a second. */
const FRAMES = [0, 24, 48, 72, 96, 120, 144, 168, 192, 216, 239];

const staged = (values: unknown, worldMs: number, layout: (typeof LAYOUTS)[number] = 'desktop'): WorldFrame => {
  const at = config.sizes[layout];
  const format: WorldFormat = { layout, width: at.width, height: at.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address: parseAddress(`/sun?size=${layout}`, config), format, motionBars: 0, worldMs, place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: values as never, config });
};
const sunOf = (frame: { objects: readonly WorldObject[] }): WorldObject | undefined => frame.objects.find((one) => one.id === 'sun.arch.sun');
const valuesOf = (rise: number, set: number) => ({ get: (name: string) => (name === 'sun.rise' ? { raw: rise, text: '' } : name === 'sun.set' ? { raw: set, text: '' } : undefined), ids: () => [] });
/** The sun's highest point with its rays, as the family draws the row: metres over the water. */
const topOf = (sun: WorldObject): number => sun.at.position[1] + (sun.box[1] * ARCH_SUN.widthShare) / 2;
/** The arch's middle across: where the sun stands with no value (the top of its path). */
const archMiddle = (frame: WorldFrame): number => sunOf(staged(null, frame.worldMs ?? MOMENT, frame.format.layout as (typeof LAYOUTS)[number]))!.at.position[0];

describe('the Sun page: the sun under the water', () => {
  it.each(LAYOUTS)('%s: at night the sun rests whole under the water line at the foot nearer in time', (layout) => {
    // Evening: the last sunset 2 h ago, the next sunrise in 7 h: the right foot. Small hours: 8 h ago and in 1 h: the left foot.
    const evening = staged(valuesOf(MOMENT + 7 * HOUR_MS, MOMENT - 2 * HOUR_MS), MOMENT, layout), small = staged(valuesOf(MOMENT + HOUR_MS, MOMENT - 8 * HOUR_MS), MOMENT, layout);
    for (const [frame, side] of [[evening, 1], [small, -1]] as const) {
      const sun = sunOf(frame)!;
      expect(sun.part).toBe('arch-sun');
      expect(sun.at.position[1]).toBeCloseTo(-sun.box[1] * ARCH_SUN_UNDER_SHARE, 12);
      expect(topOf(sun)).toBeLessThan(ARCH_SUN.waterCut.levelM);
      expect(Math.sign(sun.at.position[0] - archMiddle(frame))).toBe(side);
      expect(sun.values.sunk).toBe(1);
      expect(sun.values.share).toBe(null);
    }
    // The two feet are one distance from the arch's middle: the path's two ends.
    expect(sunOf(evening)!.at.position[0] - archMiddle(evening)).toBeCloseTo(archMiddle(small) - sunOf(small)!.at.position[0], 9);
  });

  it('by day the sun stands over the line and says so; with no value it stands at the top; a polar night stages none', () => {
    const day = sunOf(staged(valuesOf(MOMENT - 3 * HOUR_MS, MOMENT + 9 * HOUR_MS), MOMENT))!;
    expect(day.values.sunk).toBe(0);
    expect(day.at.position[1] - day.box[1] / 2).toBeGreaterThan(0);
    expect(sunOf(staged(null, MOMENT))!.values.sunk).toBe(0);
    const polar = { get: (name: string) => (name === 'sun.next' ? { raw: 'sunrise', text: '' } : undefined), ids: () => [] };
    expect(sunOf(staged(polar, MOMENT))).toBeUndefined();
  });

  it('the family\'s row is cut at the water the arch is cut at', () => {
    expect(ARCH_SUN.waterCut).toEqual(ARCH.waterCut);
  });

  it.each([['sunset', 1], ['sunrise', -1]] as const)('the hour\'s move across %s: one sun, never unformed, through the water line', (_, way) => {
    // Sunset at the half hour: the day's end staged 30 minutes before it, the night's 30 minutes after. Sunrise: the mirror.
    const edge = MOMENT, dayAt = edge - way * HOUR_MS / 2, nightAt = edge + way * HOUR_MS / 2;
    const day = staged(way > 0 ? valuesOf(edge - 15 * HOUR_MS, edge) : valuesOf(edge, edge + 15 * HOUR_MS), dayAt);
    const night = staged(way > 0 ? valuesOf(edge + 9 * HOUR_MS, edge) : valuesOf(edge, edge - 9 * HOUR_MS), nightAt);
    const [from, to] = way > 0 ? [day, night] : [night, day];
    const move = hourMove(1);
    const tops = FRAMES.map((frame) => {
      const sun = sunOf(stageMove(from as never, to as never, moveState(move, 0, frame / 240, { film: true })) as never)!;
      expect(sun, `frame ${frame}`).toBeDefined();
      expect(sun.arrival?.way, `frame ${frame}`).not.toBe('unform');
      expect(sun.arrival?.way, `frame ${frame}`).not.toBe('form');
      return topOf(sun);
    });
    // Going down (or up) all the way, over the line at the day's end of the move and under it at the night's.
    for (let k = 1; k < tops.length; k += 1) expect((tops[k] - tops[k - 1]) * way, `frame ${FRAMES[k]}`).toBeLessThanOrEqual(1e-12);
    const [dayTop, nightTop] = way > 0 ? [tops[0], tops[tops.length - 1]] : [tops[tops.length - 1], tops[0]];
    expect(dayTop).toBeGreaterThan(0);
    expect(nightTop).toBeLessThan(0.002);
  });
});
