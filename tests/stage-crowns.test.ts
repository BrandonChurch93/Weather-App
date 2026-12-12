// THE CROWNS OF THIS WEEK'S PILLARS BREAK THE WATER ON ONE FRAME (the lead's ruling of Dec 10, 2026, 4:38 AM MT; kit/spec/MOTION.md
// 9.4, Now to This week: "their pillars rise out of the sea beneath them as rigid wholes"). A pillar starts a share of its own height
// under the sea (`UNDER_SEA_SHARE`, src/motion/settings.ts), so a short pillar is not frames behind a tall one: with every pillar
// 0.02 m under, the shortest of the showcase day came through five frames after the tallest. Walked through the real stage and mover.
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';

const config = loadConfig();
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
/** The bar the move starts on: on a beat, so a beat of the move is a beat of motion time. */
const START_BARS = 3;
const LENGTH = motion.MOVES['screen-to-screen'].lengthBeats;
/** A film's frame, in beats (30 frames a beat). */
const FRAMES_A_BEAT = 30;
const FRAMES = LENGTH * FRAMES_A_BEAT;
const DAYS = 7;
const { UNDER_SEA_M, UNDER_SEA_SHARE } = motion.motionSettings;
const PILLAR = /^week\.pillar\.\d+$/;
/** The first frame on which the pillars are staged: the one after the lift begins (`WEEK_LIFT_BEATS`, src/motion/moves.ts; it was frame 1 while the lift began at beat 0). */
const FIRST = motion.WEEK_LIFT_BEATS[0] * FRAMES_A_BEAT + 1;

const address = (path: string): Address => parseAddress(`${path}?mode=capture`, config);
const shown = (path: string, layout: Layout): motion.Shown => ({ address: address(path), layout });
const staged = (state: motion.Shown, motionBars: number): Staged => {
  const size = config.sizes[state.layout];
  const frame = stageFrame({
    address: state.address,
    format: { layout: state.layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: state.address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
const tall = (one: WorldObject): number => one.box[1] * one.at.scale[1];
/** How far a pillar's top stands over the sea (the stage's level 0), in metres; under it, a negative number. */
const top = (one: WorldObject): number => one.at.position[1] + tall(one) / 2;
/** The pillars of a move's frame, by id. */
const pillarsAt = (from: string, to: string, layout: Layout, frame: number): WorldObject[] => {
  const bars = START_BARS + motion.barsOfBeats(frame / FRAMES_A_BEAT);
  const mover = motion.moverOfMove(shown(from, layout), shown(to, layout), START_BARS);
  return motion.moverStaged(mover, bars, (state) => staged(state, bars)).objects.filter((one) => PILLAR.test(one.id)).sort((a, b) => a.id.localeCompare(b.id));
};
/** For each pillar, the first frame of the move on which its top is over the sea (`over`) or no longer over it. */
const firstFrames = (from: string, to: string, layout: Layout, over: boolean): number[] => {
  const first = new Map<string, number>();
  for (let frame = 0; frame <= FRAMES; frame += 1) {
    const here = new Map(pillarsAt(from, to, layout, frame).map((one) => [one.id, one]));
    for (let day = 0; day < DAYS; day += 1) {
      const id = `week.pillar.${day}`, one = here.get(id);
      if (!first.has(id) && (one !== undefined && top(one) > 0) === over) first.set(id, frame);
    }
  }
  return [...first.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, frame]) => frame);
};

describe('This week\'s pillars rise out of the sea and sink into it together', () => {
  it.each(LAYOUTS)('%s: the share is the old depth over the tallest pillar of the showcase day, so the tallest starts where it did', (layout) => {
    const rest = staged(shown('/week', layout), START_BARS).objects.filter((one) => PILLAR.test(one.id));
    expect(rest).toHaveLength(DAYS);
    expect(Math.max(...rest.map(tall)) * UNDER_SEA_SHARE).toBeCloseTo(UNDER_SEA_M, 9);
    // The first frame on which the pillars are staged: each a share of its own height under the sea.
    const early = pillarsAt('/now', '/week', layout, FIRST);
    expect(early).toHaveLength(DAYS);
    for (const one of early) expect(-top(one) / tall(one), one.id).toBeGreaterThan(UNDER_SEA_SHARE * 0.9);
    for (const one of early) expect(-top(one), one.id).toBeLessThanOrEqual(UNDER_SEA_M + 1e-9);
  });

  it.each(LAYOUTS)('%s: Now to This week: the seven crowns break the water on one frame, and none stands still or sinks on the way', (layout) => {
    const breaks = firstFrames('/now', '/week', layout, true);
    expect(breaks).toHaveLength(DAYS);
    expect(Math.max(...breaks) - Math.min(...breaks), `frames ${breaks.join(', ')}`).toBe(0);
    let before = pillarsAt('/now', '/week', layout, FIRST);
    for (let frame = FIRST + 1; frame <= FRAMES; frame += 1) {
      const here = pillarsAt('/now', '/week', layout, frame);
      here.forEach((one, i) => expect(top(one), `${one.id}, frame ${frame}`).toBeGreaterThanOrEqual(top(before[i])));
      before = here;
    }
  });

  it.each(LAYOUTS)('%s: This week back to Now: the seven crowns go under on one frame', (layout) => {
    const sinks = firstFrames('/week', '/now', layout, false);
    expect(sinks).toHaveLength(DAYS);
    expect(Math.max(...sinks) - Math.min(...sinks), `frames ${sinks.join(', ')}`).toBe(0);
  });

  it.each(LAYOUTS)('%s: the glass is rigid through the move: no pillar\'s box or scale changes while it rises', (layout) => {
    const rest = new Map(staged(shown('/week', layout), START_BARS).objects.filter((one) => PILLAR.test(one.id)).map((one) => [one.id, one]));
    for (const frame of [FIRST, 55, 60, 90, 119]) {
      for (const one of pillarsAt('/now', '/week', layout, frame)) {
        expect(one.box, `${one.id}, frame ${frame}`).toEqual(rest.get(one.id)?.box);
        expect(one.at.scale, `${one.id}, frame ${frame}`).toEqual(rest.get(one.id)?.at.scale);
      }
    }
  });
});
