// THE TWO MAKES OF STORM'S SCULPTURE THROUGH A STEP OF SIZE (kit/spec/MOTION.md 12.8 SP33: "In a move that crosses between
// iPhone and the other two layouts the sculpture clouds over and clears into the other make, as in a change of kind (9.3)";
// the lead's ruling of Dec 8, 2026, 2:48 AM MT: the old make whole to the half, the new whole after, glass 1 minus clouded,
// no glide of the box; and his ruling of 9:12 AM MT on the lab's sheet: the glass is held at `MAKES_GLASS_LEAST` at least, so
// the tower keeps a body with form through the hand-over, where glass gone whole left flat vapour). Held here by the part and not by a name, so the case reads the same on a tree that names the two
// makes alike: on every frame of the step the sculpture is there, one make whole in its own boxes, under whole vapour;
// its glass clouds over to the half and clears after it; no frame of the step is without it.
import { describe, expect, it } from 'vitest';

import { parseAddress } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import { LAYOUTS } from '../src/core/config/validate';
import type { WorldFormat, WorldFrame, WorldObject } from '../src/core/frame';
import { BEATS_PER_BAR } from '../src/core/settings';
import { moveEndBars, moveState, sizeMove } from '../src/motion/moves';
import { changedHands, stageMove } from '../src/motion/stageMove';
import { MAKES, MAKES_GLASS_LEAST } from '../src/motion/travellers';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { SCULPTURE_BOXES, SCULPTURE_ID } from '../src/scenes/storm/settings';
import { stormSculpture } from '../src/scenes/storm/sculpture';

const config = loadConfig();
const PART = 'storm-sculpture';
// A live frame's step: a sixtieth of a second, in bars; the step begins a quarter of a beat past a beat.
const FRAME_BARS = 1 / 60 / config.motion.liveBeatSeconds / BEATS_PER_BAR;
const START_BARS = 3 + 0.25 / BEATS_PER_BAR;
const NEAR = 1e-9;
/** The least glass the leaving make holds on the step's first frame and the arriving make on its last: all but a frame's part. */
const GLASS_AT_THE_ENDS_LEAST = 0.9;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
const staged = (layout: Layout, bars: number): WorldFrame => {
  const address = parseAddress('/storm', config);
  return stageFrame({ address, format: formatOf(layout), motionBars: bars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};
const asStaged = (frame: WorldFrame): Staged => ({ camera: frame.camera, air: frame.air, objects: [...frame.objects] });
interface Step { late: boolean; objects: readonly WorldObject[] }
/** Every frame of a step of size on Storm, first to last before its end: the sculpture's objects and whether the words have changed hands. */
function framesOf(from: Layout, to: Layout): Step[] {
  const move = sizeMove(), end = moveEndBars(move, START_BARS), frames: Step[] = [];
  for (let bars = START_BARS; bars < end - NEAR; bars += FRAME_BARS) {
    const state = moveState(move, START_BARS, bars);
    const objects = stageMove(asStaged(staged(from, bars)), asStaged(staged(to, bars)), state).objects as readonly WorldObject[];
    frames.push({ late: changedHands(state), objects: objects.filter((object) => object.part === PART) });
  }
  return frames;
}
/** The steps between two layouts whose makes differ, both ways. */
const STEPS: readonly (readonly [Layout, Layout])[] = LAYOUTS.flatMap((from) => LAYOUTS.filter((to) => SCULPTURE_BOXES[to] !== SCULPTURE_BOXES[from]).map((to) => [from, to] as const));
const boxesOf = (objects: readonly WorldObject[]): readonly (readonly number[])[] => objects.map((object) => [...object.box]);

describe('the two makes of the storm through a step of size (MOTION 12.8 SP33)', () => {
  it('the mover names the two makes by the scene\'s own words', () => {
    const words = [...new Set(LAYOUTS.map((layout) => SCULPTURE_ID[layout]))].sort();
    expect(words.length).toBe(2);
    expect(MAKES.map((pair) => [pair.one, pair.other].sort())).toContainEqual(words);
  });

  it('no frame of the step is without the sculpture: three pieces on every frame', () => {
    expect(STEPS.length).toBeGreaterThan(0);
    for (const [from, to] of STEPS) {
      const frames = framesOf(from, to);
      expect(frames.length, `${from} to ${to}`).toBeGreaterThan(30);
      frames.forEach((frame, index) => expect(frame.objects.length, `${from} to ${to} frame ${index}`).toBe(SCULPTURE_BOXES[from].length));
    }
  });

  it('the old make stands whole in its own boxes until the words change hands, the new make whole in its own from then: no box between', () => {
    for (const [from, to] of STEPS) {
      const old = boxesOf(stormSculpture(config, from)), next = boxesOf(stormSculpture(config, to));
      expect(old, `${from} to ${to}`).not.toEqual(next);
      let before = 0, after = 0;
      for (const [index, frame] of framesOf(from, to).entries()) {
        expect(boxesOf(frame.objects), `${from} to ${to} frame ${index}`).toEqual(frame.late ? next : old);
        if (frame.late) after += 1; else before += 1;
      }
      expect(before, `${from} to ${to} before`).toBeGreaterThan(0);
      expect(after, `${from} to ${to} after`).toBeGreaterThan(0);
    }
  });

  it('it clouds over and clears as in a change of kind: whole vapour on every frame, the glass falling to its least by the half and rising after', () => {
    for (const [from, to] of STEPS) {
      const frames = framesOf(from, to);
      const glass: number[] = [];
      for (const [index, frame] of frames.entries()) {
        for (const object of frame.objects) {
          const arrival = object.arrival;
          expect(arrival?.way, `${from} to ${to} frame ${index} ${object.id}`).toBe('cloud');
          expect(arrival?.vapour, `${from} to ${to} frame ${index} ${object.id}`).toBe(1);
          expect(arrival?.opacity, `${from} to ${to} frame ${index} ${object.id}`).toBe(1);
          // The three pieces go as one.
          expect(arrival?.glass, `${from} to ${to} frame ${index} ${object.id}`).toBe(frame.objects[0]?.arrival?.glass);
        }
        glass.push(frame.objects[0]?.arrival?.glass ?? Number.NaN);
      }
      const hands = frames.findIndex((frame) => frame.late);
      expect(hands, `${from} to ${to}`).toBeGreaterThan(0);
      for (let index = 1; index < frames.length; index += 1) {
        if (index < hands) expect(glass[index]!, `${from} to ${to} frame ${index} falls`).toBeLessThanOrEqual(glass[index - 1]!);
        else if (index > hands) expect(glass[index]!, `${from} to ${to} frame ${index} rises`).toBeGreaterThanOrEqual(glass[index - 1]!);
      }
      expect(glass[0]!, `${from} to ${to} first`).toBeGreaterThanOrEqual(GLASS_AT_THE_ENDS_LEAST);
      expect(glass[glass.length - 1]!, `${from} to ${to} last`).toBeGreaterThanOrEqual(GLASS_AT_THE_ENDS_LEAST);
      // Held at the least from where the clouding reaches it to where the clearing leaves it: the two frames either side of the
      // hand-over stand on it, and no frame of the step is under it.
      expect(MAKES_GLASS_LEAST).toBe(0.5);
      expect(glass[hands - 1]!, `${from} to ${to} the last frame of the old make`).toBe(MAKES_GLASS_LEAST);
      expect(glass[hands]!, `${from} to ${to} the first frame of the new make`).toBe(MAKES_GLASS_LEAST);
      expect(Math.min(...glass), `${from} to ${to} the least`).toBe(MAKES_GLASS_LEAST);
    }
  });

  it('two layouts that share a make step with the sculpture whole and untouched; the step done is the new size\'s staging itself', () => {
    for (const from of LAYOUTS) for (const to of LAYOUTS) {
      if (from === to) continue;
      const move = sizeMove(), end = moveEndBars(move, START_BARS);
      const there = staged(to, end);
      const done = stageMove(asStaged(staged(from, end)), asStaged(there), moveState(move, START_BARS, end)).objects.filter((object) => object.part === PART);
      expect(done, `${from} to ${to} done`).toEqual(there.objects.filter((object) => object.part === PART));
      if (SCULPTURE_BOXES[from] !== SCULPTURE_BOXES[to]) continue;
      for (const [index, frame] of framesOf(from, to).entries()) {
        expect(frame.objects.length, `${from} to ${to} frame ${index}`).toBe(SCULPTURE_BOXES[from].length);
        for (const object of frame.objects) expect(object.arrival?.way, `${from} to ${to} frame ${index} ${object.id}`).not.toBe('cloud');
      }
    }
  });
});
