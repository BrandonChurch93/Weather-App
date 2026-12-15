// The hour ring's sculptures change hands with their own words (kit/FAULTS.md row 585; LAB ONLY, Dec 14, 2026; src/motion/settings.ts, `RING_HANDS`;
// the lead's D1958 item 4): in a change of place every hour whose icon's code differs dips through the numbers' beat as its words do, its code
// changing at its thinnest, within 2 frames of the frame its words change hands, and the twelve never in one frame. Under reduced motion the stage
// thins nothing and nothing slides. What is drawn is the small icons' drawer's; this reads what the stage hands it.
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import * as motion from '../src/motion';
import { RING_HANDS } from '../src/motion/settings';
import { stageFrame } from '../src/scenes';
import type { SceneValues, Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';

const config = loadConfig();
/** The frames of a bar at the live rate. */
const FRAMES_PER_BAR = 60 * config.motion.liveBeatSeconds * 4;
const FRAMES_PER_BEAT = FRAMES_PER_BAR / 4;
/** The bar the move starts on. */
const START_BARS = 1;
/** The two places (the showcase's pair of row 585) and the icon every hour of each holds here; the hours of `SAME_K` hold one code at both. */
const OLD = { place: 'denver-co', kind: 'rainbow', code: 'I05' };
const NEW = { place: 'nampa-id', kind: 'sunny', code: 'I01' };
const SAME_K = [4, 9];
const SAME_CODE = 'I03';
const HOUR = /^now\.ring\.hour\.\d+$/;
/** Whole, within the arithmetic. */
const WHOLE = 1 - 1e-9;

const valuesOf = (code: string): SceneValues => ({
  get: (name) => {
    const k = /^hour\[(\d+)\]\.icon$/.exec(name);
    return k ? ({ raw: SAME_K.includes(Number(k[1])) ? SAME_CODE : code } as ReturnType<SceneValues['get']>) : undefined;
  },
  count: () => 0,
  ids: () => [],
});
const address = (path: string): Address => parseAddress(`${path}${path.includes('?') ? '&' : '?'}mode=capture`, config);
const shown = (path: string, layout: Layout): motion.Shown => ({ address: address(path), layout });
const stage = (state: motion.Shown): Staged => {
  const size = config.sizes[state.layout], here = state.address.place === NEW.place ? NEW : OLD;
  const frame = stageFrame({
    address: address(`/now?place=${state.address.place}&kind=${state.address.kind ?? here.kind}`),
    format: { layout: state.layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: START_BARS,
    worldMs: 0,
    place: { id: state.address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -420 },
    values: valuesOf(here.code),
    config,
  });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
interface Hour { id: string; code: string; ahead: number; opacity: number; glass: number; vapour: number }
function walk(layout: Layout, reducedMotion = false): { frames: { beat: number; hours: Hour[] }[]; old: Hour[]; next: Hour[]; lengthBeats: number } {
  const from = shown(`/now?place=${OLD.place}`, layout), to = shown(`/now?place=${NEW.place}`, layout);
  const mover = motion.moverOfMove(from, to, START_BARS, { reducedMotion });
  expect(mover.legs.length).toBe(1);
  const move = mover.legs[0].move, lengthBars = motion.barsOfBeats(move.lengthBeats), count = Math.round(lengthBars * FRAMES_PER_BAR);
  const hoursOf = (staged: Staged): Hour[] => staged.objects.filter((one) => HOUR.test(one.id)).map((one) => {
    const arrival = (one as motion.MovedObject).arrival;
    return { id: one.id, code: String(one.values.code), ahead: Number(one.values.hoursAhead), opacity: arrival?.opacity ?? 1, glass: arrival?.glass ?? 1, vapour: arrival?.vapour ?? 1 };
  });
  const frames = Array.from({ length: count + 1 }, (_, i) => ({ beat: (i / count) * move.lengthBeats, hours: hoursOf(motion.moverStaged(mover, START_BARS + (i / count) * lengthBars, stage)) }));
  return { frames, old: hoursOf(stage(from)), next: hoursOf(stage(to)), lengthBeats: move.lengthBeats };
}

/** The layouts whose Now is staged with the ring (the iPad and the iPhone; config, `camera.ring.<layout>.seen`). */
const RINGED = (['desktop', 'ipad', 'iphone'] as Layout[]).filter((layout) => stage(shown(`/now?place=${OLD.place}`, layout)).objects.some((one) => HOUR.test(one.id)));

describe('the layouts that hold the ring', () => {
  it('are at least one', () => expect(RINGED.length).toBeGreaterThan(0));
});

describe.each(RINGED)('the hour ring through a change of place, %s', (layout) => {
  const { frames, old, next } = walk(layout);
  const ids = old.map((one) => one.id);
  const runOf = (id: string) => frames.map((frame) => ({ beat: frame.beat, hour: frame.hours.find((one) => one.id === id)! }));
  const changing = ids.filter((id) => old.find((one) => one.id === id)!.code !== next.find((one) => one.id === id)!.code);
  /** The frame an hour's code is first the new one's. */
  const turnOf = (id: string): number => runOf(id).findIndex((one) => one.hour.code === next.find((hour) => hour.id === id)!.code);

  it('stages twelve hours, ten of which change their code here', () => {
    expect(ids.length).toBe(12);
    expect(changing.length).toBe(12 - SAME_K.length);
  });

  it('hands every hour on every frame, once', () => {
    for (const frame of frames) expect(frame.hours.map((one) => one.id).sort(), `beat ${frame.beat}`).toEqual([...ids].sort());
  });

  it('starts as the old place\'s ring whole and ends as the new one\'s whole', () => {
    expect(frames[0].hours).toEqual(old);
    expect(frames[frames.length - 1].hours).toEqual(next);
  });

  it('an hour whose code does not change is whole on every frame', () => {
    for (const id of ids.filter((one) => !changing.includes(one))) for (const one of runOf(id)) expect(one.hour.opacity, `${id}, beat ${one.beat}`).toBe(1);
  });

  /** The numbers' beat of the move (9.3, beat 2), and the share of it gone at a beat of the move. */
  const beatOf = motion.MOVES['place-to-place'].travels.find((one) => one.name === RING_HANDS.beat)!;
  const shareAt = (beat: number): number => Math.min(1, Math.max(0, (beat - beatOf.fromBeat) / (beatOf.toBeat - beatOf.fromBeat)));
  /** The frames of that beat, and of the shorter side of an hour's dip. */
  const BEAT_FRAMES = (beatOf.toBeat - beatOf.fromBeat) * FRAMES_PER_BEAT;
  const SIDE_FRAMES = (0.5 - RING_HANDS.within) * BEAT_FRAMES;
  /** The first frame on which the words are the place's arrived at (src/ui/screens/shared/move.tsx, `placeStands`: the half of the numbers' beat). */
  const wordsTurn = frames.findIndex((frame) => shareAt(frame.beat) >= 0.5);
  /** How much of a word that dips is there at a share of the beat: out over its first half, in over its second (`partShown`). */
  const wordAt = (share: number): number => Math.abs(2 * share - 1);

  it('names the numbers\' beat, and the words change hands inside the move', () => {
    expect(beatOf.toBeat).toBeGreaterThan(beatOf.fromBeat);
    expect(wordsTurn).toBeGreaterThan(0);
    expect(wordsTurn).toBeLessThan(frames.length - 1);
  });

  it('an hour changes its code within 2 frames of the frame its words change hands (D1958 item 4)', () => {
    for (const id of changing) expect(Math.abs(turnOf(id) - wordsTurn), id).toBeLessThanOrEqual(2);
  });

  it('never all the hours on one frame: at most half of those that change, and the change goes round in the order of the hours ahead', () => {
    const turns = changing.map((id) => ({ ahead: old.find((one) => one.id === id)!.ahead, at: turnOf(id) })).sort((a, b) => a.ahead - b.ahead);
    for (let i = 1; i < turns.length; i += 1) expect(turns[i].at, `hours ahead ${turns[i - 1].ahead} and ${turns[i].ahead}`).toBeGreaterThanOrEqual(turns[i - 1].at);
    expect(turns[turns.length - 1].at).toBeGreaterThan(turns[0].at);
    const onOne = new Map<number, number>();
    for (const turn of turns) onOne.set(turn.at, (onOne.get(turn.at) ?? 0) + 1);
    expect(Math.max(...onOne.values())).toBeLessThanOrEqual(changing.length / 2);
  });

  it('an hour changes its code only at its thinnest, and its code changes once', () => {
    for (const id of changing) {
      const run = runOf(id), at = turnOf(id);
      // The two frames about the change are each within one frame's way of the thinnest.
      const near = RING_HANDS.least + (1 - RING_HANDS.least) / SIDE_FRAMES;
      expect(Math.max(run[at - 1].hour.opacity, run[at].hour.opacity), `${id}, beat ${run[at].beat}`).toBeLessThanOrEqual(near + 1e-9);
      for (let i = at; i < run.length; i += 1) expect(run[i].hour.code, `${id}, beat ${run[i].beat}`).toBe(run[at].hour.code);
    }
  });

  it('an hour\'s icon is as strong as its own words on every frame, within the way its thinnest lies from the beat\'s half', () => {
    // The icon's least stands in for the words' nothing, and its thinnest lies at most `within` of the beat from the half: twice that of a half beat's dip, on the shorter side.
    const apart = RING_HANDS.least + (2 * RING_HANDS.within) / (0.5 - RING_HANDS.within);
    for (const id of changing) for (const one of runOf(id)) expect(Math.abs(one.hour.opacity - wordAt(shareAt(one.beat))), `${id}, beat ${one.beat}`).toBeLessThanOrEqual(apart + 1e-9);
  });

  it('no icon steps: the largest change of an hour from one frame to the next is one frame of its dip', () => {
    const most = (1 - RING_HANDS.least) / SIDE_FRAMES;
    for (const id of changing) {
      const run = runOf(id);
      for (let i = 1; i < run.length; i += 1) expect(Math.abs(run[i].hour.opacity - run[i - 1].hour.opacity), `${id}, beat ${run[i].beat}`).toBeLessThanOrEqual(most + 1e-9);
    }
  });

  it('an hour is whole outside the numbers\' beat and never under the least, its glass clear and its vapour whole', () => {
    for (const id of changing) {
      const run = runOf(id);
      expect(run.filter((one) => one.hour.opacity < WHOLE).length, id).toBeGreaterThan(0);
      for (const one of run) {
        if (one.beat <= beatOf.fromBeat || one.beat >= beatOf.toBeat) expect(one.hour.opacity, `${id}, beat ${one.beat}`).toBe(1);
        expect(one.hour.opacity, `${id}, beat ${one.beat}`).toBeGreaterThanOrEqual(RING_HANDS.least);
        // The small icons' drawer shows vapour times opacity (src/world/small/arrival.ts, `gradeOf`).
        expect(one.hour.glass, `${id}, beat ${one.beat}`).toBe(1);
        expect(one.hour.vapour, `${id}, beat ${one.beat}`).toBe(1);
      }
    }
  });
});

describe.each(RINGED)('the hour ring through a change of place under reduced motion, %s', (layout) => {
  const { frames, old, next } = walk(layout, true);

  it('starts as the old place\'s ring and ends as the new one\'s', () => {
    expect(frames[0].hours).toEqual(old);
    expect(frames[frames.length - 1].hours).toEqual(next);
  });

  it('the stage thins no hour and moves none: the fade is the frame\'s own cross of the two pictures (MOTION 9.2, M10)', () => {
    for (const frame of frames) for (const hour of frame.hours) {
      expect(hour.opacity, `${hour.id}, beat ${frame.beat}`).toBe(1);
      expect(hour.glass, `${hour.id}, beat ${frame.beat}`).toBe(1);
      expect(hour.vapour, `${hour.id}, beat ${frame.beat}`).toBe(1);
    }
  });
});
