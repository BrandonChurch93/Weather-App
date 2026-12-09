// The hour ring through a move from one kind to another (Now on iPad and iPhone).
//
// THE LEAD'S RULING (Dec 8, 2026, 1:16 PM and 1:19 PM MT), since the kit is silent on the ring in such a move: the ring
// reads ONE end's instant at a time, the leaving end's up to the hero's swap and the arriving end's after it. So over the
// whole move the NOW point's angle takes two values only, and no hour changes but at the swap. The ground is
// kit/spec/MOTION.md, 9.3, the row "Kind to kind": the sky crosses over and no travel is drawn; and 7.1: the NOW point
// goes round with the clock, too slowly to see.
//
// THE FAULT it mends (read by the world, Dec 8, 2026): the runtime handed both ends of the move the one gliding instant
// of the frame (src/capture/drawn.ts, `inputOf`), and between two recorded days that instant runs through eleven days, so
// a white point ran round the ring and the ring's suns and moons changed places from step to step.
//
// THE SEAM: `SceneInput.ring` (src/scenes/contract.ts), written by the runtime with `ringInstantOf` (src/capture/drawn.ts),
// the same function this test stages with. Left out, the ring reads the frame's instant and values, as it always did.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { ringInstantOf } from '../src/capture/drawn';
import type { WorldObject } from '../src/core/frame';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import type { SceneInput, SceneValues, Staged } from '../src/scenes/contract';
import { RING_HOURS, RING_MARK_ID } from '../src/scenes/now/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { config } from './camera-shared';

const HOUR_MS = 3600000;
const FRAME_BARS = 1 / 60 / motion.liveSecondsOfBars(1);
const START_BARS = 2;
/** Frames read past the move's end: the frame is the arrived state alone there. */
const AFTER_FRAMES = 30;
const OFFSET_MINUTES = -360;
/** The two ends' own instants: the showcase's, and one 11 days, 1 hour and 2 minutes later (the two recorded days of the world's read lay 11.04 days apart). */
const LEAVING_MS = Date.parse(config.showcase.moment);
const ARRIVING_MS = LEAVING_MS + (11 * 24 + 1) * HOUR_MS + 2 * 60000;
const START_OF: Record<string, number> = { rain: LEAVING_MS, snow: ARRIVING_MS };

type Layout = 'ipad' | 'iphone';
const shown = (kind: string, layout: Layout): motion.Shown => ({ address: parseAddress(`/?kind=${kind}&mode=capture`, config), layout });
const startOf = (state: motion.Shown): number => START_OF[state.address.kind ?? ''];
/** Values that name their kind and their hour: `hour[k].icon` of a kind at an instant is `<kind>@<the whole hour it stands for>`. */
const valuesOf = (kind: string, ms: number): SceneValues => ({
  get: (name) => {
    const k = /^hour\[(\d+)\]\.icon$/.exec(name);
    return k ? ({ raw: `${kind}@${Math.floor((ms + HOUR_MS / 2) / HOUR_MS) + Number(k[1]) - 1}` } as ReturnType<SceneValues['get']>) : undefined;
  },
  count: () => 0,
  ids: () => [],
});
const inputOf = (state: motion.Shown, bars: number, worldMs: number, ring?: SceneInput['ring']): SceneInput => {
  const size = config.sizes[state.layout as Layout];
  return {
    address: state.address, format: { layout: state.layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: bars, worldMs, place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: OFFSET_MINUTES }, values: valuesOf(state.address.kind ?? '', worldMs), config,
    ...(ring !== undefined ? { ring } : {}),
  };
};
const stagedOf = (input: SceneInput, falls?: motion.FallWords): Staged => {
  const frame = stageFrame({ ...input, ...(falls ? { weatherEnded: falls.weatherEnded, weatherStartedBeats: falls.weatherStartedBeats } : {}) });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
const ringOf = (objects: readonly WorldObject[]): WorldObject[] => objects.filter((object) => object.part === 'hour-ring');
const markOf = (objects: readonly WorldObject[]): WorldObject => objects.find((object) => object.id === RING_MARK_ID)!;
const hoursOf = (objects: readonly WorldObject[]): string[] =>
  ringOf(objects).filter((object) => object.id !== RING_MARK_ID).map((object) => `${object.id} ${object.at.position.join(',')} ${object.values.hoursAhead} ${object.values.k} ${object.values.code}`);

interface MoveFrame { bars: number; hands: boolean; running: boolean; staged: Staged }
/** Every frame of the move at 60 a second, staged as the runtime stages it: the frame's instant glides, the ring's is `ringInstantOf`'s. */
const framesOf = (layout: Layout, handed: boolean): MoveFrame[] => {
  let mover = motion.moverOfMove(shown('rain', layout), shown('snow', layout), START_BARS);
  const leg = mover.legs[0];
  const count = Math.ceil((motion.moveEndBars(leg.move, START_BARS) - START_BARS) / FRAME_BARS) + AFTER_FRAMES;
  return Array.from({ length: count + 1 }, (_, f) => {
    const bars = START_BARS + f * FRAME_BARS;
    mover = motion.moverSettle(mover, bars);
    const state = motion.legState(leg, bars);
    const worldMs = motion.moverSkyNumber(mover, bars, startOf);
    const stage = (one: motion.Shown, falls?: motion.FallWords): Staged => {
      const ms = handed ? ringInstantOf(mover, bars, worldMs, motion.moverSkyNumber(mover, bars, startOf), startOf) : null;
      return stagedOf(inputOf(one, bars, worldMs, ms === null ? undefined : { worldMs: ms, utcOffsetMinutes: OFFSET_MINUTES, values: valuesOf(one.address.kind ?? '', ms) }), falls);
    };
    return { bars, hands: state.done || motion.changedHands(state), running: state.running, staged: motion.moverStages(mover, bars) ? motion.moverStaged(mover, bars, stage) : stage(mover.shown) };
  });
};

describe('the hour ring at rest', () => {
  for (const layout of ['ipad', 'iphone'] as const) {
    it(`${layout}: with the word left out, or holding the frame's own instant and values, the staging is the same to the letter`, () => {
      const plain = inputOf(shown('rain', layout), START_BARS, LEAVING_MS);
      const without = JSON.stringify(stageFrame(plain).objects);
      expect(ringOf(stageFrame(plain).objects).length).toBe(RING_HOURS + 1);
      expect(JSON.stringify(stageFrame({ ...plain, ring: null }).objects)).toBe(without);
      expect(JSON.stringify(stageFrame({ ...plain, ring: { worldMs: plain.worldMs, utcOffsetMinutes: OFFSET_MINUTES, values: plain.values } }).objects)).toBe(without);
    });
    it(`${layout}: the word moves the ring alone: its mark, its hours and their icons stand by the word's instant and values`, () => {
      const plain = inputOf(shown('rain', layout), START_BARS, LEAVING_MS);
      const other = inputOf(shown('rain', layout), START_BARS, ARRIVING_MS);
      const worded = stageFrame({ ...plain, ring: { worldMs: ARRIVING_MS, utcOffsetMinutes: OFFSET_MINUTES, values: other.values } }).objects;
      expect(JSON.stringify(ringOf(worded))).toBe(JSON.stringify(ringOf(stageFrame(other).objects)));
      const rest = (objects: readonly WorldObject[]): string => JSON.stringify(objects.filter((object) => object.part !== 'hour-ring'));
      expect(rest(worded)).toBe(rest(stageFrame(plain).objects));
      // The two instants are told apart by the mark and by every hour, or the cases below prove nothing.
      expect(markOf(worded).values.clockDeg).not.toBe(markOf(stageFrame(plain).objects).values.clockDeg);
      // The place's own offset at the word's instant is the word's: an hour on, the mark stands one hour on.
      const hourOn = stageFrame({ ...plain, ring: { worldMs: LEAVING_MS, utcOffsetMinutes: OFFSET_MINUTES + 60, values: plain.values } }).objects;
      expect((Number(markOf(hourOn).values.hourOfDay) - Number(markOf(stageFrame(plain).objects).values.hourOfDay) + 24) % 24).toBeCloseTo(1, 9);
    });
  }
});

describe('the hour ring through a move from one kind to another', () => {
  for (const layout of ['ipad', 'iphone'] as const) {
    const leaving = stagedOf(inputOf(shown('rain', layout), START_BARS, LEAVING_MS)).objects;
    const arriving = stagedOf(inputOf(shown('snow', layout), START_BARS, ARRIVING_MS)).objects;
    const frames = framesOf(layout, true);

    it(`${layout}: the move is read whole: it runs, its words change hands inside it, and both ends hold a ring`, () => {
      expect(frames.filter((frame) => frame.running).length).toBeGreaterThan(60);
      const swap = frames.findIndex((frame) => frame.hands);
      expect(swap).toBeGreaterThan(0);
      expect(frames[swap].running).toBe(true);
      expect(frames.slice(swap).every((frame) => frame.hands)).toBe(true);
      expect(ringOf(leaving).length).toBe(RING_HOURS + 1);
      expect(ringOf(arriving).length).toBe(RING_HOURS + 1);
    });
    it(`${layout}: the NOW point's angle takes two values only over the whole move: the leaving end's to the swap, the arriving end's after`, () => {
      const angles = frames.map((frame) => Number(markOf(frame.staged.objects).values.clockDeg));
      expect([...new Set(angles)].length).toBe(2);
      for (const [f, frame] of frames.entries()) {
        const end = markOf(frame.hands ? arriving : leaving);
        const mark = markOf(frame.staged.objects);
        expect(mark.values.clockDeg, `frame ${f}`).toBe(end.values.clockDeg);
        expect(mark.values.hourOfDay, `frame ${f}`).toBe(end.values.hourOfDay);
        expect(mark.at.position, `frame ${f}`).toEqual(end.at.position);
        expect(mark.at.rotation, `frame ${f}`).toEqual(end.at.rotation);
      }
    });
    it(`${layout}: no hour changes its place, its count or its icon but at the swap`, () => {
      const reads = frames.map((frame) => hoursOf(frame.staged.objects).join('|'));
      expect([...new Set(reads)].length).toBe(2);
      for (const [f, frame] of frames.entries()) expect(reads[f], `frame ${f}`).toBe(hoursOf(frame.hands ? arriving : leaving).join('|'));
      // The icons are the end's own: the leaving kind's before the swap, the arriving kind's after.
      expect(hoursOf(leaving).every((hour) => hour.includes(' rain@'))).toBe(true);
      expect(hoursOf(arriving).every((hour) => hour.includes(' snow@'))).toBe(true);
    });
    it(`${layout}: handed no word, the same move shows the fault (the frame's gliding instant turns the ring)`, () => {
      const angles = framesOf(layout, false).map((frame) => Number(markOf(frame.staged.objects).values.clockDeg));
      expect([...new Set(angles)].length).toBeGreaterThan(2);
    });
  }
});

describe('the runtime\'s ring instant (src/capture/drawn.ts, `ringInstantOf`)', () => {
  it('is none with no move running, so a page at rest is asked nothing more', () => {
    expect(ringInstantOf(motion.moverAt(shown('rain', 'ipad')), START_BARS, LEAVING_MS, LEAVING_MS, startOf)).toBeNull();
  });
  it('is the frame\'s instant less the glide\'s start, on the start of the end whose words stand', () => {
    const mover = motion.moverOfMove(shown('rain', 'ipad'), shown('snow', 'ipad'), START_BARS);
    const end = motion.moveEndBars(mover.legs[0].move, START_BARS);
    const glide = LEAVING_MS + 3 * HOUR_MS;
    // Seven seconds of the clock into the move's glide: the ring's instant is seven seconds past the end's own start.
    expect(ringInstantOf(mover, START_BARS, glide + 7000, glide, startOf)).toBe(LEAVING_MS + 7000);
    expect(ringInstantOf(mover, end, glide + 7000, glide, startOf)).toBe(ARRIVING_MS + 7000);
  });
});
