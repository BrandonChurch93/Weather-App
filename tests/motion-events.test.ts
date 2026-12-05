// Events in the runtime (kit/spec/MOTION.md, M6, 2.1, 9.2, the ruling after
// 9.7), the film's hours (`hand:turn`), the camera as drawn (12.9, 12.10),
// the short kind change under the finger (9.5) and the loop's real seconds.

import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import * as motion from '../src/motion';

const config = loadConfig();
const SEED = config.seed;
const camera = config.camera as unknown as { breathe: { sideMm: number; heightMm: number }; turn: { minHeightM: number } };
const FRAME = 1 / 60 / motion.liveSecondsOfBars(1);
const SCHEDULE = motion.scheduleBars();
const address = (path: string): Address => parseAddress(`${path}${path.includes('?') ? '&' : '?'}mode=capture`, config);
const shown = (path: string): motion.Shown => ({ address: address(path), layout: 'desktop' });
const at = (bars: number, more: Partial<motion.EventsInput> = {}) => motion.eventsOfFrame({ seed: SEED, kind: 'rainbow', motionBars: bars, moves: [], cues: null, reducedMotion: false, ...more });
/** Every start of every event over one schedule, found frame by frame. */
const starts = (more: Partial<motion.EventsInput> = {}, fromBars = 0, bars = SCHEDULE) => {
  const found = new Map<string, number>();
  for (let b = fromBars; b < fromBars + bars; b += FRAME) for (const one of at(b, more)) found.set(`${one.name}@${one.startBars.toFixed(4)}`, one.startBars);
  // Only the starts inside the span: an event begun before it and still running is not one of its starts.
  return [...found.entries()].map(([key, startBars]) => ({ name: key.split('@')[0], startBars })).filter((one) => one.startBars >= fromBars - 1e-9 && one.startBars < fromBars + bars);
};
const count = (list: { name: string }[], name: string) => list.filter((one) => one.name === name).length;

describe('events on their schedule (M6, 2.1)', () => {
  it('the rainbow fires gust 2, drip 6 and sunbreak 1 per schedule, each start on a whole beat, no two on one beat', () => {
    const all = starts();
    expect(count(all, 'gust')).toBe(2);
    expect(count(all, 'drip')).toBe(6);
    expect(count(all, 'sunbreak')).toBe(1);
    const beats = all.map((one) => motion.beatsOfBars(one.startBars));
    for (const beat of beats) expect(Math.abs(beat - Math.round(beat))).toBeLessThan(1e-9);
    expect(new Set(beats.map((beat) => Math.round(beat))).size).toBe(beats.length);
  });
  it('the schedule repeats every 8 bars and is the same whenever it is asked', () => {
    for (const bars of [0.3, 2.75, 5.1, 7.9]) {
      expect(at(bars + SCHEDULE).map((one) => [one.name, one.share.toFixed(9)])).toEqual(at(bars).map((one) => [one.name, one.share.toFixed(9)]));
      expect(at(bars)).toEqual(at(bars));
    }
  });
  it('a kind with no line written out fires nothing of its own', () => {
    expect(starts({ kind: 'clear_day' })).toEqual([]);
  });
  it('reduced motion: no gust, half the drips, sunbreak stays at half strength', () => {
    const all = starts({ reducedMotion: true });
    expect(count(all, 'gust')).toBe(0);
    expect(count(all, 'drip')).toBe(3);
    expect(count(all, 'sunbreak')).toBe(1);
    for (let b = 0; b < SCHEDULE; b += FRAME) for (const one of at(b, { reducedMotion: true })) expect(one.strength).toBe(one.name === 'sunbreak' ? 0.5 : 1);
  });
});

describe('events and moves (9.2)', () => {
  const all = starts();
  it('no event starts inside a move, and events start again on the first beat after it', () => {
    for (const held of all) {
      // A move of 4 beats laid over this event's start.
      const move: motion.EventMove = { startBars: held.startBars - 0.5, endBars: held.startBars + 0.5, spec: motion.MOVES['kind-to-kind'], fromKind: 'rainbow', toKind: 'rainbow', reduced: false };
      const with_ = starts({ moves: [move] });
      expect(with_.some((one) => one.name === held.name && Math.abs(one.startBars - held.startBars) < 1e-9)).toBe(false);
      // Every other start stands as it was: those before the move, and those from its end on.
      const others = all.filter((one) => one.startBars < move.startBars || one.startBars >= move.endBars);
      expect(with_.length).toBe(others.length);
    }
  });
  it('the film: cues fire on their bars and the natural schedule is held off', () => {
    const cues: motion.EventCue[] = [{ name: 'gust', atBars: 1.25, lengthBeats: 6 }, { name: 'sunbreak', atBars: 3, lengthBeats: 8 }];
    const cued = starts({ cues });
    expect(cued).toEqual([{ name: 'gust', startBars: 1.25 }, { name: 'sunbreak', startBars: 3 }]);
    expect(at(1.25, { cues })[0]).toMatchObject({ name: 'gust', share: 0, by: 'cue' });
    expect(starts({ cues: [] })).toEqual([]);
  });
});

describe('bow.shoot is part of the move that brings the rainbow (3.6, the ruling after 9.7)', () => {
  const into = (spec: motion.MoveSpec, startBars: number, more: Partial<motion.EventMove> = {}): motion.EventMove => ({
    startBars, endBars: startBars + motion.barsOfBeats(spec.lengthBeats), spec, fromKind: 'thunderstorm', toKind: 'rainbow', reduced: false, ...more,
  });
  it('in a move of 4 beats it launches 2 beats before the end and lands on the end, and it is not held off', () => {
    const move = into(motion.MOVES['kind-to-kind'], 3);
    const launch = move.endBars - motion.barsOfBeats(2);
    expect(motion.bowShootAt(move, launch - FRAME)).toBeNull();
    expect(motion.bowShootAt(move, launch)).toMatchObject({ name: 'bow.shoot', share: 0, by: 'move', fade: false });
    expect(motion.bowShootAt(move, move.endBars - FRAME)!.share).toBeGreaterThan(0.98);
    expect(motion.bowShootAt(move, move.endBars)).toBeNull();
    // Inside the move the schedule is held off and the bow still shoots.
    expect(at(launch + 0.1, { moves: [move] }).some((one) => one.name === 'bow.shoot')).toBe(true);
  });
  it('in a shorter move it launches on the last beat', () => {
    const short = into(motion.kindShortMove('thunderstorm', 'rainbow'), 3);
    expect(motion.bowShootAt(short, short.endBars - motion.barsOfBeats(1))!.share).toBe(0);
    expect(motion.bowShootAt(short, short.endBars - motion.barsOfBeats(1) - FRAME)).toBeNull();
  });
  it('a move that leaves the rainbow, or stays on it, shoots no bow', () => {
    const move = into(motion.MOVES['kind-to-kind'], 3);
    for (let b = 2; b < 6; b += FRAME) {
      expect(motion.bowShootAt({ ...move, fromKind: 'rainbow', toKind: 'snow' }, b)).toBeNull();
      expect(motion.bowShootAt({ ...move, fromKind: 'rainbow' }, b)).toBeNull();
    }
  });
  it('reduced motion: a fade of 2 beats that starts when the move has ended', () => {
    const fade = motion.reducedMove(motion.MOVES['kind-to-kind']);
    const move = into(fade, 3, { reduced: true });
    expect(motion.bowShootAt(move, move.endBars - FRAME)).toBeNull();
    expect(motion.bowShootAt(move, move.endBars)).toMatchObject({ share: 0, fade: true });
    expect(motion.bowShootAt(move, move.endBars + motion.barsOfBeats(2))).toBeNull();
  });
  it('a move is remembered for one schedule after it ends, then forgotten', () => {
    const move = into(motion.MOVES['kind-to-kind'], 3);
    expect(motion.movesRemembered([move], move.endBars + SCHEDULE - FRAME)).toHaveLength(1);
    expect(motion.movesRemembered([move], move.endBars + SCHEDULE)).toHaveLength(0);
    expect(motion.movesRemembered([move], 2)).toHaveLength(0);
  });
});

describe("the film's hours: hand:turn and hand:now (9.5; FILM, the cues)", () => {
  const script: motion.HandScript = { fromBars: 11.5, landBars: 12.5, hours: 3, backBars: 14, nowHour: 17.5 };
  it('before the thumb it is now; it lands 3 hours on exactly on the cue; from hand:now it goes back and ends on now', () => {
    expect(motion.handScripted(script, 11)).toMatchObject({ shownHour: 17.5, skyHoursFromNow: 0, atNow: true });
    expect(motion.handScripted(script, 12.5 - FRAME).shownHour).toBeLessThan(20.5);
    expect(motion.handScripted(script, 12.5)).toMatchObject({ shownHour: 20.5, skyHoursFromNow: 3, returning: false });
    expect(motion.handScripted(script, 13.9).skyHoursFromNow).toBe(3);
    expect(motion.handScripted(script, 14 + FRAME).returning).toBe(true);
    expect(motion.handScripted(script, 15)).toMatchObject({ shownHour: 17.5, skyHoursFromNow: 0, atNow: true, returning: false });
  });
  it('the sky never moves faster than 4 hours per beat, even when the thumb is faster', () => {
    const fast: motion.HandScript = { fromBars: 2, landBars: 2.25, hours: 12, backBars: 6, nowHour: 8 };
    let last = motion.handScripted(fast, 1.9).skyHoursFromNow;
    for (let b = 1.9 + FRAME; b < 9; b += FRAME) {
      const sky = motion.handScripted(fast, b).skyHoursFromNow;
      expect(Math.abs(sky - last)).toBeLessThanOrEqual(4 * motion.beatsOfBars(FRAME) * 1.6 + 1e-9);
      last = sky;
    }
    expect(motion.handScripted(fast, 2.25).vapour).toBe(false);
    expect(motion.handScripted(fast, 2.2).vapour).toBe(true);
    expect(motion.handScripted(fast, 5).skyHoursFromNow).toBe(12);
  });
});

describe('the camera as drawn (12.9, 12.10)', () => {
  const rest = { position: [0, 0.35, 2.4] as const, yawDeg: 0, pitchDeg: 0, focalPx: 1800 };
  it('breathing moves it by camera.breathe at most, closes with the loop, and is none under reduced motion', () => {
    let side = 0;
    let height = 0;
    for (let b = 0; b < motion.loopBars(); b += FRAME) {
      const drifted = motion.cameraWithDrift(rest, motion.breathing(b));
      side = Math.max(side, Math.abs(drifted.position[0] - rest.position[0]));
      height = Math.max(height, Math.abs(drifted.position[1] - rest.position[1]));
      expect(drifted.position[2]).toBe(rest.position[2]);
      expect(drifted.focalPx).toBe(1800);
    }
    expect(side).toBeCloseTo(camera.breathe.sideMm / 1000, 5);
    expect(height).toBeCloseTo(camera.breathe.heightMm / 1000, 5);
    expect(motion.cameraWithDrift(rest, motion.breathing(0.4))).toEqual(motion.cameraWithDrift(rest, motion.breathing(0.4 + motion.loopBars())));
    expect(motion.cameraWithDrift(rest, motion.breathing(0.4, true))).toBe(rest);
  });
  it('a turned view keeps the camera as far from the hero, looking at it, and never under the least height', () => {
    const far = Math.hypot(...rest.position);
    const turned = motion.cameraTurned(rest, motion.viewUnderDrag(200, 0));
    expect(turned.yawDeg).toBe(10);
    expect(Math.hypot(...turned.position)).toBeCloseTo(far, 9);
    expect(turned.position[1]).toBeCloseTo(rest.position[1], 9);
    // It looks along (-sin yaw, -cos yaw): straight at the upright axis.
    expect(Math.atan2(turned.position[0], turned.position[2]) * (180 / Math.PI)).toBeCloseTo(10, 9);
    const sunk = motion.cameraTurned(rest, motion.viewUnderDrag(0, -10000));
    expect(sunk.position[1]).toBeGreaterThanOrEqual(camera.turn.minHeightM - 1e-12);
    expect(Math.hypot(...sunk.position)).toBeCloseTo(far, 9);
    expect(motion.cameraTurned(rest, motion.viewUnderDrag(300, 100, 'touch'))).toBe(rest);
  });
  it('released, it is back at rest after 2 beats with no step; under reduced motion it changes once, at the half of the fade', () => {
    const view = motion.viewUnderDrag(300, 60);
    let last = motion.cameraTurned(rest, view).position[0];
    let biggest = 0;
    for (let b = FRAME; b <= motion.barsOfBeats(2) + FRAME; b += FRAME) {
      const x = motion.cameraTurned(rest, motion.viewAfterRelease(view, 5, 5 + b)).position[0];
      biggest = Math.max(biggest, Math.abs(x - last));
      last = x;
    }
    expect(last).toBe(0);
    expect(biggest).toBeLessThan(0.05);
    const changes = new Set<number>();
    for (let b = 0; b <= motion.barsOfBeats(1.5); b += FRAME) changes.add(motion.cameraTurned(rest, motion.viewAfterRelease(view, 5, 5 + b, true)).position[0]);
    expect(changes.size).toBe(2);
  });
});

describe('the short kind change under the finger (9.5)', () => {
  it('is 2 beats: cloud over and move, then clear; the new weather is born from beat 2', () => {
    const short = motion.moveBetween(shown('/now?kind=rain'), shown('/now?kind=snow'), undefined, true)!;
    expect(short.lengthBeats).toBe(2);
    expect(short.newWeatherStartsBeat).toBe(1);
    expect(motion.moveBetween(shown('/now?kind=rain'), shown('/now?kind=snow'))!.lengthBeats).toBe(4);
    // A screen change under the finger is still a screen change.
    expect(motion.moveBetween(shown('/now?kind=rain'), shown('/tonight?kind=rain'), undefined, true)!.name).toBe('screen-to-screen');
  });
  it('only one change runs at a time: a second kind waits for the first to end', () => {
    let mover = motion.moverAt(shown('/now?kind=rain'));
    mover = motion.moverFollow(mover, shown('/now?kind=snow'), 2, { underFinger: true });
    mover = motion.moverFollow(mover, shown('/now?kind=clear_night'), 2.2, { underFinger: true });
    expect(mover.legs).toHaveLength(1);
    expect(mover.queued?.address.kind).toBe('clear_night');
    mover = motion.moverFollow(mover, shown('/now?kind=clear_night'), 2.2 + motion.barsOfBeats(3), { underFinger: true });
    expect(mover.legs).toHaveLength(1);
    expect(mover.legs[0].to.address.kind).toBe('clear_night');
    expect(mover.legs[0].move.lengthBeats).toBe(2);
  });
});

describe("the loop's bar in real seconds, for the recorder", () => {
  const loop = config.loop as { barSeconds: number; seconds: number; fps: number };
  it('frame n is n / fps seconds in, one bar is loop.barSeconds, and the two agree with motion time', () => {
    for (const n of [0, 1, 29, 30, 119, 239]) {
      const frame = motion.loopAt(n);
      expect(frame.seconds).toBe(n / loop.fps);
      expect(frame.barSeconds).toBe(loop.barSeconds);
      expect(frame.motionBars * frame.barSeconds).toBeCloseTo(frame.seconds, 12);
    }
    expect(motion.loopAt(motion.loopFrames() - 1).seconds).toBeCloseTo(loop.seconds - 1 / loop.fps, 12);
  });
});

describe("the hours an address holds ahead (capture's `ahead`)", () => {
  it('puts the point of light and the sky that many hours on, at rest', () => {
    const read = motion.handHeld(19.5, 3);
    expect(read.shownHour).toBe(22.5);
    expect(read.skyHour).toBe(22.5);
    expect(read.skyHoursFromNow).toBe(3);
    expect(read.atNow).toBe(false);
    expect(read.settling || read.returning || read.vapour).toBe(false);
    expect(motion.handHeld(19.5, 0).atNow).toBe(true);
  });
  it("puts the Map's knob there, not playing", () => {
    expect(motion.timeBarHeld(5.5)).toEqual({ hoursFromNow: 5.5, hourLit: 5, playing: false });
  });
});
