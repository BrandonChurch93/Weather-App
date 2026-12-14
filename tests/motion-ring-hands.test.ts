// The hour ring's sculptures change hands one after another (kit/FAULTS.md row 585; LAB ONLY, Dec 14, 2026; src/motion/settings.ts, `RING_HANDS`):
// in a change of place every hour whose icon's code differs has a short window of its own inside the vapour's beat, the windows in the order of
// the hours ahead. What is drawn is the small icons' drawer's; this reads what the stage hands it.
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
function walk(layout: Layout): { frames: { beat: number; hours: Hour[] }[]; old: Hour[]; next: Hour[] } {
  const from = shown(`/now?place=${OLD.place}`, layout), to = shown(`/now?place=${NEW.place}`, layout);
  const mover = motion.moverOfMove(from, to, START_BARS);
  expect(mover.legs.length).toBe(1);
  const move = mover.legs[0].move, lengthBars = motion.barsOfBeats(move.lengthBeats), count = Math.round(lengthBars * FRAMES_PER_BAR);
  const hoursOf = (staged: Staged): Hour[] => staged.objects.filter((one) => HOUR.test(one.id)).map((one) => {
    const arrival = (one as motion.MovedObject).arrival;
    return { id: one.id, code: String(one.values.code), ahead: Number(one.values.hoursAhead), opacity: arrival?.opacity ?? 1, glass: arrival?.glass ?? 1, vapour: arrival?.vapour ?? 1 };
  });
  const frames = Array.from({ length: count + 1 }, (_, i) => ({ beat: (i / count) * move.lengthBeats, hours: hoursOf(motion.moverStaged(mover, START_BARS + (i / count) * lengthBars, stage)) }));
  return { frames, old: hoursOf(stage(from)), next: hoursOf(stage(to)) };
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

  it('no two hours change their code on one frame, and the change goes round in the order of the hours ahead', () => {
    const turns = changing.map((id) => ({ ahead: old.find((one) => one.id === id)!.ahead, at: turnOf(id) })).sort((a, b) => a.ahead - b.ahead);
    for (const turn of turns) expect(turn.at).toBeGreaterThan(0);
    for (let i = 1; i < turns.length; i += 1) expect(turns[i].at, `hours ahead ${turns[i - 1].ahead} and ${turns[i].ahead}`).toBeGreaterThan(turns[i - 1].at);
  });

  it('an hour changes its code only at its thinnest, and its code changes once', () => {
    for (const id of changing) {
      const run = runOf(id), at = turnOf(id);
      // Within one frame's way of the window's half: the square of 1 frame over half the window's frames, of what thins.
      const near = RING_HANDS.least + (1 - RING_HANDS.least) * (1 / ((RING_HANDS.window * FRAMES_PER_BEAT) / 2)) ** 2;
      expect(Math.min(run[at - 1].hour.opacity, run[at].hour.opacity), `${id}, beat ${run[at].beat}`).toBeLessThanOrEqual(near + 1e-9);
      expect(Math.max(run[at - 1].hour.opacity, run[at].hour.opacity), `${id}, beat ${run[at].beat}`).toBeLessThanOrEqual(RING_HANDS.least + (1 - RING_HANDS.least) * (2 / ((RING_HANDS.window * FRAMES_PER_BEAT) / 2)) ** 2 + 1e-9);
      for (let i = at; i < run.length; i += 1) expect(run[i].hour.code, `${id}, beat ${run[i].beat}`).toBe(run[at].hour.code);
    }
  });

  it('no hour is under whole for longer than its window, and none is ever under the least (D1150 item 3: no hour is emptied)', () => {
    const most = Math.ceil(RING_HANDS.window * FRAMES_PER_BEAT);
    for (const id of changing) {
      const run = runOf(id), thin = run.filter((one) => one.hour.opacity < WHOLE);
      expect(thin.length, id).toBeGreaterThan(0);
      expect(thin.length, id).toBeLessThanOrEqual(most);
      for (const one of run) expect(one.hour.opacity, `${id}, beat ${one.beat}`).toBeGreaterThanOrEqual(RING_HANDS.least);
      // Its glass stays clear and its vapour whole: the small icons' drawer shows vapour times opacity (src/world/small/arrival.ts, `gradeOf`).
      for (const one of run) { expect(one.hour.glass, `${id}, beat ${one.beat}`).toBe(1); expect(one.hour.vapour, `${id}, beat ${one.beat}`).toBe(1); }
    }
  });

  it('the whole ring is never thin at once: on every frame at least half the hours are whole', () => {
    let least = ids.length;
    for (const frame of frames) least = Math.min(least, frame.hours.filter((one) => one.opacity >= WHOLE).length);
    expect(least).toBeGreaterThanOrEqual(ids.length / 2);
  });
});
