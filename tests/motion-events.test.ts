// Events in the runtime (kit/spec/MOTION.md, M6, 2.1, 9.2, the ruling after
// 9.7), the film's hours (`hand:turn`), the camera as drawn (12.9, 12.10),
// the short kind change under the finger (9.5) and the loop's real seconds.

import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { hashSeed, hashToUnit } from '../src/core/random';
import { cuesForTheApp } from '../src/film/events';
import * as motion from '../src/motion';
import { bowRun } from '../src/world/light/bow';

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
  it('the opening holds the schedule off from before it began: an event the repeating schedule starts before bar 0 does not run on the first frames', () => {
    const opening = (heldFromBars?: number): motion.EventMove => ({ startBars: 0, endBars: 2, spec: motion.openingMove('first'), fromKind: null, toKind: 'rainbow', reduced: false, ...(heldFromBars === undefined ? {} : { heldFromBars }) });
    // The case exists: with the opening told as a move like any other, something of the schedule runs across bar 0.
    const across = [];
    for (let b = 0; b < 2; b += FRAME) for (const one of at(b, { moves: [opening()] })) if (one.by === 'schedule') across.push(one);
    expect(across.length).toBeGreaterThan(0);
    expect(across.every((one) => one.startBars < 0)).toBe(true);
    // Told as the opening, nothing of the schedule runs inside it, and the schedule starts again after it.
    for (let b = 0; b < 2; b += FRAME) expect(at(b, { moves: [opening(motion.FROM_BEFORE)] }).filter((one) => one.by === 'schedule')).toEqual([]);
    const after = starts({ moves: [opening(motion.FROM_BEFORE)] }, 2, SCHEDULE);
    expect(after.length).toBeGreaterThan(0);
    expect(after.every((one) => one.startBars >= 2)).toBe(true);
  });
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
  it('a move that leaves the rainbow takes the bow away over its first travel (3.6: it leaves by thinning away from its end); one that stays on it shoots no bow', () => {
    const move = into(motion.MOVES['kind-to-kind'], 3);
    // The run back: from the move's first frame over the beat in which the old sculpture goes, whole from there to the move's end, nothing before or after the move.
    const leaves = (spec: motion.MoveSpec, beats: number) => {
      const away = into(spec, 3, { fromKind: 'rainbow', toKind: 'snow' });
      for (let b = 2; b < 6; b += FRAME) {
        const bow = motion.bowShootAt(away, b);
        if (b < away.startBars || b >= away.endBars) expect(bow).toBeNull();
        else {
          expect(bow).toMatchObject({ name: 'bow.shoot', by: 'move', fade: false, leaving: true });
          expect(bow!.share).toBeCloseTo(Math.min((b - away.startBars) / motion.barsOfBeats(beats), 1), 9);
        }
      }
    };
    leaves(motion.MOVES['kind-to-kind'], 1);
    // The short move under the finger: its first beat of two. A change of place: the beat in which the old sculpture slides off.
    leaves(motion.kindShortMove('rainbow', 'snow'), 1);
    leaves(motion.MOVES['place-to-place'], 1);
    // Under reduced motion no run: the move's own fade takes the bow with the picture that leaves.
    expect(motion.bowShootAt(into(motion.reducedMove(motion.MOVES['kind-to-kind']), 3, { fromKind: 'rainbow', toKind: 'snow', reduced: true }), 3)).toBeNull();
    for (let b = 2; b < 6; b += FRAME) expect(motion.bowShootAt({ ...move, fromKind: 'rainbow' }, b)).toBeNull();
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

describe("the film's cues: the written length, the instant on the beat, what it is on (FILM, the column Instant)", () => {
  const beat = motion.barsOfBeats(1);
  const run = (cue: motion.FilmCue, bars: number, kind: string | null = null) => at(bars, { kind, cues: [cue] }).find((one) => one.name === cue.name) ?? null;
  it('a null length is the written length of the event on the kind the cue names', () => {
    const cue: motion.FilmCue = { name: 'gust', atBars: 4, lengthBeats: null, on: 'blizzard' };
    expect(motion.cueSpan(cue, 'rainbow').endBars).toBeCloseTo(4 + 3 * beat, 12);
    expect(motion.cueSpan({ ...cue, on: undefined }, 'rainbow').endBars).toBeCloseTo(4 + 6 * beat, 12);
    expect(run(cue, 4)).toMatchObject({ share: 0, by: 'cue', on: 'blizzard' });
    expect(run(cue, 4 + 3 * beat)).toBeNull();
  });
  it("the moon's glint peaks on the cue, a drop lets go on it, the funnel touches on it", () => {
    const glint = motion.cueSpan({ name: 'glint', atBars: 35.5, lengthBeats: null, instant: 'peak', on: 'full_moon' }, null);
    expect(glint.startBars).toBeCloseTo(35.5 - 0.25 * beat, 12);
    expect(motion.cueShare(glint, 35.5)).toBeCloseTo(1 / 3, 12);
    const drip = motion.cueSpan({ name: 'drip', atBars: 15.5, lengthBeats: null, instant: 'let-go', on: 'rainbow' }, null);
    expect(drip.startBars).toBeCloseTo(15.5 - beat, 12);
    expect(motion.cueShare(drip, 15.5)).toBeCloseTo(0.5, 12);
    const funnel = motion.cueSpan({ name: 'funnel.touch', atBars: 41.75, lengthBeats: null, instant: 'touch', on: 'tornado' }, null);
    expect(funnel.startBars).toBeCloseTo(41, 12);
    expect(motion.cueShare(funnel, 41.75)).toBeCloseTo(3 / 4, 12);
  });
  it("where the cue sheet says the start, the event is fitted: start on its bar, the instant on the cue's", () => {
    const mercury = motion.cueSpan({ name: 'mercury.set', atBars: 37.25, startBars: 37, lengthBeats: null, instant: 'overshoot', on: 'hot' }, null);
    expect(mercury.startBars).toBe(37);
    expect(motion.cueShare(mercury, 37)).toBe(0);
    expect(motion.cueShare(mercury, 37.25)).toBeCloseTo(2 / 3, 12);
    expect(mercury.endBars).toBeCloseTo(37.25 + beat, 12);
    // The share never goes back, and a frame asked twice is the same.
    let before = -1;
    for (let b = 37; b < mercury.endBars; b += FRAME) {
      const share = motion.cueShare(mercury, b)!;
      expect(share).toBeGreaterThanOrEqual(before);
      expect(motion.cueShare(mercury, b)).toBe(share);
      before = share;
    }
  });
  it('a cue that cannot be placed is refused by name', () => {
    expect(motion.cueFault({ name: 'lull', atBars: 2, lengthBeats: null, instant: 'peak' })).toContain('no instant "peak"');
    expect(() => motion.cueSpan({ name: 'lull', atBars: 2, lengthBeats: null, instant: 'peak' }, null)).toThrow(/cannot be placed/);
    expect(motion.cueFault({ name: 'mercury.set', atBars: 2, startBars: 3, lengthBeats: null, instant: 'overshoot' })).toContain('starts after');
    expect(motion.cueFault({ name: 'gust', atBars: 2, lengthBeats: null })).toBeNull();
    expect(motion.cueFault({ name: 'bow.shoot', atBars: 9, lengthBeats: null, instant: 'launch', heldFromBars: 9.5 })).toContain('held from after');
    expect(motion.cueFault({ name: 'bow.shoot', atBars: 9, lengthBeats: null, instant: 'launch', heldFromBars: 8 })).toBeNull();
  });
  it('a bow the film cues is the only bow: a move into the rainbow shoots none of its own', () => {
    const spec = motion.MOVES['kind-to-kind'];
    const move: motion.EventMove = { startBars: 3, endBars: 4, spec, fromKind: 'thunderstorm', toKind: 'rainbow', reduced: false };
    const own = (cues: motion.FilmCue[] | null) => {
      const seen: string[] = [];
      for (let b = 3; b < 6; b += FRAME) for (const one of at(b, { moves: [move], cues })) if (one.name === 'bow.shoot') seen.push(one.by);
      return new Set(seen);
    };
    expect(own(null)).toEqual(new Set(['move']));
    expect(own([])).toEqual(new Set(['move']));
    const cue: motion.FilmCue = { name: 'bow.shoot', atBars: 5, lengthBeats: null, instant: 'launch', on: 'rainbow' };
    expect(own([cue])).toEqual(new Set(['cue']));
    // Launch on the cue's beat, landing one beat later, at rest two beats after the launch (3.6).
    expect(run(cue, 5, 'rainbow')).toMatchObject({ share: 0, startBars: 5 });
    expect(run(cue, 5 + beat, 'rainbow')!.share).toBeCloseTo(0.5, 12);
    expect(run(cue, 5 + 2 * beat, 'rainbow')).toBeNull();
    // Before its launch a cued bow is handed as waiting (not running), so the world can hold the bow dark; nothing else waits.
    expect(run(cue, 5 - FRAME, 'rainbow')).toMatchObject({ share: 0, waiting: true });
  });
  // The lead's ruling of Dec 5, 2026, 2:00 PM MT on a cued bow that waits.
  const bowsAt = (cues: readonly motion.FilmCue[], bars: number, kind: string | null = 'rainbow') => at(bars, { kind, cues }).filter((one) => one.name === 'bow.shoot');
  const bow = (atBars: number, more: Partial<motion.FilmCue> = {}): motion.FilmCue => ({ name: 'bow.shoot', atBars, lengthBeats: null, instant: 'launch', on: 'rainbow', ...more });
  it('the first bow cue of a list waits from the start of motion time until its launch', () => {
    const cues = [bow(5), bow(9)];
    for (const b of [0, 1, 4, 5 - FRAME]) expect(bowsAt(cues, b)).toMatchObject([{ share: 0, waiting: true, startBars: 5, by: 'cue' }]);
    expect(bowsAt(cues, 5)).toMatchObject([{ share: 0, startBars: 5 }]);
    expect(bowsAt(cues, 5)[0]!.waiting).toBeUndefined();
    // The first is the first in time, not the first written.
    expect(bowsAt([bow(9), bow(5)], 2)).toMatchObject([{ waiting: true, startBars: 5 }]);
    expect(motion.bowWaiting(cues, 'rainbow', 2)).toBe(cues[0]);
  });
  it('after a landing nothing is handed until the next launch: the bow stands', () => {
    const cues = [bow(5), bow(9)];
    const landed = motion.cueSpan(cues[0]!, 'rainbow').endBars;
    for (let b = landed; b < 9 - FRAME / 2; b += FRAME) expect(bowsAt(cues, b), `bar ${b}`).toEqual([]);
    expect(motion.bowWaiting(cues, 'rainbow', 7)).toBeNull();
    expect(bowsAt(cues, 9)).toMatchObject([{ share: 0, startBars: 9 }]);
    expect(bowsAt(cues, 9)[0]!.waiting).toBeUndefined();
  });
  it('a later cue that is held waits from `heldFromBars` and not before', () => {
    const cues = [bow(5), bow(9, { heldFromBars: 8 })];
    expect(bowsAt(cues, 8 - FRAME)).toEqual([]);
    expect(bowsAt(cues, 8)).toMatchObject([{ share: 0, waiting: true, startBars: 9 }]);
    expect(bowsAt(cues, 9 - FRAME)).toMatchObject([{ share: 0, waiting: true, startBars: 9 }]);
    expect(bowsAt(cues, 9)[0]!.waiting).toBeUndefined();
    // Held or not, the first cue waits from the start.
    expect(bowsAt([bow(5, { heldFromBars: 4 }), bow(9)], 1)).toMatchObject([{ waiting: true, startBars: 5 }]);
  });
  it('the list never holds a waiting bow beside another: a running one wins, and of two that wait the nearer', () => {
    // A hold that begins while the bow before it still runs: the running one alone is handed.
    const over = [bow(5), bow(5.5, { heldFromBars: 5.1 })];
    expect(bowsAt(over, 5.2)).toHaveLength(1);
    expect(bowsAt(over, 5.2)[0]!.waiting).toBeUndefined();
    // Two that wait at once: the nearer launch.
    const two = [bow(5), bow(9, { heldFromBars: 0 }), bow(7, { heldFromBars: 0 })];
    expect(bowsAt(two, 2)).toMatchObject([{ waiting: true, startBars: 5 }]);
    expect(bowsAt(two, 6)).toMatchObject([{ waiting: true, startBars: 7 }]);
    expect(bowsAt(two, 8)).toMatchObject([{ waiting: true, startBars: 9 }]);
    for (const cues of [over, two, [bow(5), bow(9)]]) for (let b = 0; b < 10; b += FRAME) expect(bowsAt(cues, b).length, `bar ${b}`).toBeLessThanOrEqual(1);
    // Under reduced motion the waiting bow is a fade, as the running one is.
    expect(at(2, { kind: 'rainbow', cues: two, reducedMotion: true }).find((one) => one.name === 'bow.shoot')).toMatchObject({ waiting: true, fade: true });
  });
  it("the film's own list: dark before the first launch, standing between the launches, never two", () => {
    const cues = cuesForTheApp();
    const launches = cues.filter((cue) => cue.name === 'bow.shoot').map((cue) => motion.cueSpan(cue, 'rainbow')).sort((a, b) => a.startBars - b.startBars);
    expect(launches.map((span) => Math.round(span.startBars * 1000) / 1000)).toEqual([10, 12.496, 42.248]);
    // Bar 5: before the first launch, the bow waits (the world holds it dark).
    expect(bowsAt(cues, 5)).toMatchObject([{ waiting: true, share: 0, startBars: 10 }]);
    // The launches themselves.
    for (const span of launches) {
      expect(bowsAt(cues, span.startBars)).toMatchObject([{ share: 0, startBars: span.startBars, by: 'cue' }]);
      expect(bowsAt(cues, span.startBars)[0]!.waiting).toBeUndefined();
    }
    // Landed, and nothing handed until the next launch or the next hold: the bow stands (10.75 to 12.49, 13 to 42).
    expect(launches[0]!.endBars).toBeLessThanOrEqual(10.75);
    expect(launches[1]!.endBars).toBeLessThanOrEqual(13);
    for (const b of [10.75, 11, 12, 12.49, 13, 20, 30, 41.99]) expect(bowsAt(cues, b), `bar ${b}`).toEqual([]);
    // The film fills the cue sheet's hold (`closeups:back`, bar 42, holds `bow.shoot` until the launch on 42.248): from 42 it waits.
    expect(cues.find((cue) => cue.name === 'bow.shoot' && cue.atBars === launches[2]!.atBars)!.heldFromBars).toBe(42);
    for (const b of [42, 42.1, 42.24]) expect(bowsAt(cues, b), `bar ${b}`).toMatchObject([{ waiting: true, share: 0, startBars: launches[2]!.startBars }]);
    for (let b = 0; b < 44; b += FRAME) expect(bowsAt(cues, b).length, `bar ${b}`).toBeLessThanOrEqual(1);
  });
  it("the world's bow on the film's own list: dark before the first launch, whole wherever a bow has landed", () => {
    const cues = cuesForTheApp();
    const lit = (bars: number) => bowRun(at(bars, { kind: 'rainbow', cues }), false).lit;
    for (const b of [0, 5, 9.99]) expect(lit(b), `bar ${b}`).toBe(0);
    expect(lit(10)).toBe(0);
    expect(lit(10.1)).toBeGreaterThan(0);
    for (const b of [10.75, 11, 12, 12.49, 13, 20, 30, 41.99]) expect(lit(b), `bar ${b}`).toBe(1);
    // The hold the film fills (the cue sheet's `closeups:back` holds `bow.shoot` until the launch on 42.248): dark from the hold.
    for (const b of [42, 42.1, 42.24]) expect(lit(b), `bar ${b}`).toBe(0);
    // The same list with the hold taken off: the bow stands until the launch.
    const last = Math.max(...cues.filter((cue) => cue.name === 'bow.shoot').map((cue) => cue.atBars));
    const notHeld = cues.map((cue) => { if (cue.name !== 'bow.shoot' || cue.atBars !== last) return cue; const { heldFromBars: _, ...rest } = cue; return rest; });
    const litNotHeld = (bars: number) => bowRun(at(bars, { kind: 'rainbow', cues: notHeld }), false).lit;
    for (const b of [41.99, 42, 42.1, 42.24]) expect(litNotHeld(b), `bar ${b}`).toBe(1);
  });
});

describe('the event lines of the 25 kinds (section 3, Events)', () => {
  const kinds = Object.keys(config.kinds);
  it('every kind has its lines, and at least one event the film can stand on a beat (3.0)', () => {
    expect(Object.keys(motion.KIND_EVENT_LINES).sort()).toEqual([...kinds].sort());
    for (const kind of kinds) {
      const lines = motion.KIND_EVENT_LINES[kind];
      expect(lines.length, kind).toBeGreaterThan(0);
      for (const line of lines) {
        expect(motion.EVENT_NAMES, `${kind} ${line.name}`).toContain(line.name);
        expect(line.lengthBeats, `${kind} ${line.name}`).toBeGreaterThan(0);
        for (const beats of Object.values(line.instants ?? {})) expect(beats).toBeLessThanOrEqual(line.lengthBeats);
        if (line.arrival) expect(line.timesPerSchedule, `${kind} ${line.name}`).toBe(0);
      }
    }
  });
  it('each kind fires its written count per schedule, each start on a whole beat, the same on a second asking', () => {
    for (const kind of kinds) {
      const found = starts({ kind });
      for (const line of motion.KIND_EVENT_LINES[kind]) expect(count(found, line.name), `${kind} ${line.name}`).toBe(line.timesPerSchedule);
      for (const one of found) expect(Math.abs(motion.beatsOfBars(one.startBars) - Math.round(motion.beatsOfBars(one.startBars))), `${kind} ${one.name}`).toBeLessThan(1e-9);
      expect(at(3.3, { kind })).toEqual(at(3.3, { kind }));
    }
  });
  it('an event of arrival fires once, on the first beat after the move that brings the kind, and the film can hold it', () => {
    const spec = motion.MOVES['kind-to-kind'];
    const move: motion.EventMove = { startBars: 3, endBars: 4, spec, fromKind: 'rainbow', toKind: 'hot', reduced: false };
    const mercury = (bars: number, more: Partial<motion.EventsInput> = {}) => at(bars, { kind: 'hot', moves: [move], ...more }).find((one) => one.name === 'mercury.set') ?? null;
    // Restated Dec 11, 2026 (the family's line in src/motion/events.ts): it was null until the move's end; now, while the move runs, it is handed as waiting (the liquid stands in the bulb), and is none before the move.
    expect(mercury(4 - FRAME)).toMatchObject({ share: 0, startBars: 4, by: 'move', on: 'hot', waiting: true });
    expect(mercury(3 - FRAME)).toBeNull();
    expect(mercury(4)!.waiting).toBeUndefined();
    expect(mercury(4)).toMatchObject({ share: 0, startBars: 4, by: 'move', on: 'hot' });
    expect(mercury(4 + motion.barsOfBeats(2))!.share).toBeCloseTo(2 / 3, 12);
    expect(mercury(4 + motion.barsOfBeats(3))).toBeNull();
    expect(mercury(4, { cues: [{ name: 'mercury.set', atBars: 9, lengthBeats: null }] })).toBeNull();
    expect(mercury(4, { moves: [{ ...move, fromKind: 'hot' }] })).toBeNull();
    expect(mercury(4, { moves: [{ ...move, reduced: true }] })).toBeNull();
    expect(count(starts({ kind: 'hot' }), 'mercury.set')).toBe(0);
  });
  it('reduced motion: nothing that flashes or gusts, half the count of the rest', () => {
    const names = (kind: string) => motion.linesFor(kind, true).filter((line) => line.timesPerSchedule > 0).map((line) => line.name);
    expect(names('thunderstorm')).toEqual([]);
    expect(names('windy')).toEqual(['glint']);
    expect(motion.linesFor('ice', true).find((line) => line.name === 'drip')!.timesPerSchedule).toBe(4);
  });
});

describe("the rules a kind's own line adds to the schedule (3.1, 3.5, 3.21, 3.22, 3.25)", () => {
  const BEATS = SCHEDULE * 4;
  const SEEDS = [SEED, ...Array.from({ length: 200 }, (_, n) => n * 7919 + 1)];
  const schedule = (kind: string, seed: number, reduced = false) => motion.eventSchedule(seed, `showcase:${kind}`, motion.linesFor(kind, reduced));
  const of = (list: motion.ScheduledEvent[], name: string) => list.filter((one) => one.name === name).map((one) => one.startBeat);
  const on = (from: number, to: number) => (((to - from) % BEATS) + BEATS) % BEATS;
  it('`flare` on `sunny`: 4 per schedule, on the first beat of every other bar; the even bars under one seed, the odd under another', () => {
    const firsts = new Set<number>();
    for (const seed of SEEDS) {
      const flares = of(schedule('sunny', seed), 'flare');
      expect(flares).toHaveLength(4);
      for (const beat of flares) expect(beat % 4, `seed ${seed}`).toBe(0);
      expect(flares.map((beat) => beat - flares[0]), `seed ${seed}`).toEqual([0, 8, 16, 24]);
      firsts.add(flares[0]);
      expect(of(schedule('sunny', seed), 'glint')).toHaveLength(8);
    }
    expect([...firsts].sort()).toEqual([0, 4]);
    // Reduced motion halves the count: the two left still stand on the first beat of those bars.
    for (const seed of SEEDS) {
      const flares = of(schedule('sunny', seed, true), 'flare');
      expect(flares).toHaveLength(2);
      for (const beat of flares) expect(beat % 8).toBe(of(schedule('sunny', seed), 'flare')[0]);
    }
  });
  it('`aurora.surge` on `northern_lights` and `pulse` on `stars` start on a bar line', () => {
    for (const seed of SEEDS) {
      const surges = of(schedule('northern_lights', seed), 'aurora.surge');
      const pulses = of(schedule('stars', seed), 'pulse');
      expect(surges).toHaveLength(2);
      expect(pulses).toHaveLength(2);
      for (const beat of [...surges, ...pulses]) expect(beat % 4, `seed ${seed}`).toBe(0);
    }
    // The other `pulse` lines carry no such rule: one of them starts off a bar line under some seed.
    expect(SEEDS.some((seed) => of(schedule('cloudy', seed), 'pulse').some((beat) => beat % 4 !== 0))).toBe(true);
  });
  it("`sunbreak` on `showers` is never inside a `burst`: its rise and hold run while no burst does, under every seed, frame by frame under the build's", () => {
    const up = 4;
    for (const seed of SEEDS) {
      const all = schedule('showers', seed);
      expect(of(all, 'burst')).toHaveLength(2);
      expect(of(all, 'sunbreak')).toHaveLength(2);
      expect(of(all, 'drip')).toHaveLength(4);
      for (const sun of of(all, 'sunbreak')) for (const burst of of(all, 'burst')) {
        expect(on(burst, sun), `seed ${seed}: sunbreak ${sun} starts inside the burst of ${burst}`).toBeGreaterThanOrEqual(10);
        expect(on(sun, burst), `seed ${seed}: the burst of ${burst} starts in the rise or hold of sunbreak ${sun}`).toBeGreaterThanOrEqual(up);
      }
    }
    // The case exists: with the rule taken off, a sunbreak starts inside a burst under some seed.
    const plain = motion.KIND_EVENT_LINES.showers.map(({ neverInside: _, ...line }) => line);
    expect(SEEDS.some((seed) => {
      const all = motion.eventSchedule(seed, 'showcase:showers', plain);
      return of(all, 'sunbreak').some((sun) => of(all, 'burst').some((burst) => on(burst, sun) < 10));
    })).toBe(true);
    // As the runtime gives it: no frame of two schedules has a burst and a sunbreak in its rise or hold.
    for (let b = 0; b < 2 * SCHEDULE; b += FRAME) {
      const running = at(b, { kind: 'showers' });
      const lit = running.some((one) => one.name === 'sunbreak' && one.share < up / 8);
      if (lit) expect(running.some((one) => one.name === 'burst'), `bar ${b}`).toBe(false);
    }
  });
  it('`twinkle` on `clear_night`: never two in one beat', () => {
    for (const seed of SEEDS) {
      const twinkles = of(schedule('clear_night', seed), 'twinkle');
      expect(twinkles).toHaveLength(8);
      twinkles.forEach((a, i) => twinkles.forEach((b, j) => { if (i !== j) expect(Math.min(on(a, b), on(b, a)), `seed ${seed}`).toBeGreaterThanOrEqual(2); }));
    }
    for (let b = 0; b < SCHEDULE; b += FRAME) {
      const beat = Math.floor(motion.beatsOfBars(b));
      const inBeat = new Set<number>();
      for (let t = motion.barsOfBeats(beat); t < motion.barsOfBeats(beat + 1); t += FRAME) for (const one of at(t, { kind: 'clear_night' })) if (one.name === 'twinkle') inBeat.add(one.startBars);
      // A twinkle of 1.5 beats begun in the beat before may still be fading: no more than that one and the beat's own.
      expect(inBeat.size, `beat ${beat}`).toBeLessThanOrEqual(2);
      b = motion.barsOfBeats(beat + 1) - FRAME;
    }
  });
  it('under every seed no two events of a kind start on the same beat, each count is the written one, and a kind with no rule is scheduled as 2.1 alone says', () => {
    // 2.1 alone, as the schedule was before the rules: the seeded beat, or the next one free.
    const plain = (seed: number, objectName: string, lines: readonly motion.EventLine[]) => {
      const objectSeed = hashSeed(seed, objectName);
      const taken = new Set<number>();
      const events: motion.ScheduledEvent[] = [];
      lines.forEach((line, lineIndex) => {
        for (let n = 0; n < line.timesPerSchedule; n += 1) {
          let beat = Math.floor(hashToUnit(objectSeed, lineIndex, n) * BEATS);
          while (taken.has(beat)) beat = (beat + 1) % BEATS;
          taken.add(beat);
          events.push({ name: line.name, startBeat: beat, lengthBeats: line.lengthBeats });
        }
      });
      return events.sort((a, b) => a.startBeat - b.startBeat);
    };
    const ruled = Object.keys(motion.KIND_EVENT_LINES).filter((kind) => motion.KIND_EVENT_LINES[kind].some((line) => line.starts || line.neverInside || line.apartBeats));
    expect(ruled.sort()).toEqual(['clear_night', 'northern_lights', 'showers', 'stars', 'sunny', 'thunderstorm', 'tornado']); // restated Dec 13, 2026 (row 119): the two kinds with flashes keep 2.1's gap on the schedule itself
    for (const kind of Object.keys(motion.KIND_EVENT_LINES)) for (const seed of SEEDS) for (const reduced of [false, true]) {
      const lines = motion.linesFor(kind, reduced);
      const all = schedule(kind, seed, reduced);
      expect(new Set(all.map((one) => one.startBeat)).size, `${kind} seed ${seed}`).toBe(all.length);
      for (const line of lines) expect(of(all, line.name), `${kind} ${line.name}`).toHaveLength(line.timesPerSchedule);
      if (!ruled.includes(kind)) expect(all, `${kind} seed ${seed}`).toEqual(plain(seed, `showcase:${kind}`, lines));
    }
  });
  it('a rule that cannot be kept is an error, never a silent drop', () => {
    const burst = motion.EVENT_FORMS.burst;
    const sunbreak = motion.EVENT_FORMS.sunbreak;
    // Four bursts of 10 beats can cover the 32: no rise and hold of 4 beats is left clear under every seed.
    const crowded = [{ ...burst, timesPerSchedule: 16 }, { ...sunbreak, timesPerSchedule: 2, neverInside: { name: 'burst' as const, clearBeats: 4 } }];
    expect(() => motion.eventSchedule(SEED, 'crowded', crowded)).toThrow(/no place on the schedule is left for sunbreak/);
    expect(() => motion.eventSchedule(SEED, 'five', [{ ...motion.EVENT_FORMS.flare, timesPerSchedule: 5, starts: 'other-bar' as const }])).toThrow(/no place on the schedule is left for flare 5 of 5/);
  });
});

describe('an event on the first beat of a move (9.2)', () => {
  const spec = motion.MOVES['kind-to-kind'];
  const length = motion.barsOfBeats(spec.lengthBeats);
  // A drip of the rainbow's schedule and the beat it starts on.
  const drip = starts().find((one) => one.name === 'drip')!;
  const names = (bars: number, moves: motion.EventMove[]) => at(bars, { moves }).filter((one) => one.by === 'schedule' && one.startBars === drip.startBars).map((one) => one.name);
  it('the first beat of a move is inside the move: an event of the schedule that would start on it does not fire, on that frame or after', () => {
    const move: motion.EventMove = { startBars: drip.startBars, endBars: drip.startBars + length, spec, fromKind: 'rainbow', toKind: 'rainbow', reduced: false };
    // The address alone, with no move, has the drip on its first frame.
    expect(names(drip.startBars, [])).toEqual(['drip']);
    expect(at(drip.startBars).find((one) => one.name === 'drip' && one.startBars === drip.startBars)!.share).toBe(0);
    expect(names(drip.startBars, [move])).toEqual([]);
    expect(names(drip.startBars + FRAME, [move])).toEqual([]);
    // What the move's first frame holds off is exactly what starts on its first beat: everything begun before runs on.
    const before = (moves: motion.EventMove[]) => at(drip.startBars, { moves }).filter((one) => one.startBars < drip.startBars);
    expect(before([move])).toEqual(before([]));
    expect(at(drip.startBars, { moves: [move] })).toEqual(at(drip.startBars).filter((one) => one.startBars !== drip.startBars));
  });
  it('the first beat after a move is outside it: an event that starts on the beat the move ends fires', () => {
    const move: motion.EventMove = { startBars: drip.startBars - length, endBars: drip.startBars, spec, fromKind: 'rainbow', toKind: 'rainbow', reduced: false };
    expect(names(drip.startBars, [move])).toEqual(['drip']);
    expect(names(drip.startBars - FRAME, [move])).toEqual([]);
  });
  it('with the schedule held off as the film holds it, the address alone and the first frame of the move carry the same events: none of the schedule', () => {
    const move: motion.EventMove = { startBars: drip.startBars, endBars: drip.startBars + length, spec, fromKind: 'rainbow', toKind: 'rainbow', reduced: false };
    expect(at(drip.startBars, { cues: [] })).toEqual([]);
    expect(at(drip.startBars, { cues: [], moves: [move] })).toEqual([]);
  });
});

describe('a drawer draws an event only on the kind it names', () => {
  const running = (name: string, on: string | null) => ({ name, on });
  it('an event whose `on` is not a kind the frame draws reaches no drawer; one with no `on` reaches every kind', () => {
    // The film's fast run: smoke's flare is still running when the cut brings ice.
    const events = [running('flare', 'smoke'), running('drop', 'ice'), running('gust', null)];
    expect(motion.eventsForDrawers(events, ['ice', undefined, undefined]).map((one) => one.name)).toEqual(['drop', 'gust']);
    expect(motion.eventsForDrawers(events, ['dust', undefined, undefined]).map((one) => one.name)).toEqual(['gust']);
    expect(motion.eventsForDrawers(events, ['smoke']).map((one) => one.name)).toEqual(['flare', 'gust']);
  });
  it('inside a move the frame draws the two kinds its air is between: the bow of the move that brings the rainbow reaches its drawer before the air changes hands', () => {
    const spec = motion.MOVES['kind-to-kind'];
    const move: motion.EventMove = { startBars: 3, endBars: 3 + motion.barsOfBeats(spec.lengthBeats), spec, fromKind: 'thunderstorm', toKind: 'rainbow', reduced: false };
    const bow = motion.eventsOfFrame({ seed: 1, kind: 'thunderstorm', motionBars: move.endBars - motion.barsOfBeats(1), moves: [move], cues: null, reducedMotion: false }).filter((one) => one.name === 'bow.shoot');
    expect(bow).toHaveLength(1);
    expect(motion.eventsForDrawers(bow, ['thunderstorm', 'thunderstorm', 'rainbow'])).toHaveLength(1);
    expect(motion.eventsForDrawers(bow, ['thunderstorm', undefined, undefined])).toHaveLength(0);
  });
});

describe("reduced motion's slow glow, `lightning.swell` (3.8; row 628 of kit/FAULTS.md)", () => {
  const BEATS = SCHEDULE * 4;
  const SEEDS = [SEED, ...Array.from({ length: 200 }, (_, n) => n * 7919 + 1)];
  const MARK: Readonly<Record<string, string>> = { 'lightning.glow': 'G', 'lightning.strike': 'S', gust: 'U', 'lightning.swell': 'W' };
  /** One mark a beat: a capital on the beat an event starts, small while it runs on, `#` where two stand, `.` where none. */
  const row = (kind: string, reducedMotion: boolean): string => {
    let out = '';
    for (let beat = 0; beat < BEATS; beat += 1) {
      const marks = at(motion.barsOfBeats(beat), { kind, reducedMotion }).filter((one) => MARK[one.name]).map((one) => (one.share === 0 ? MARK[one.name]! : MARK[one.name]!.toLowerCase()));
      out += marks.length === 0 ? '.' : marks.length === 1 ? marks[0] : '#';
    }
    return out;
  };
  const startsOf = (seed: number, kind: string, names: readonly string[]) => motion.eventSchedule(seed, `showcase:${kind}`, motion.linesFor(kind, false)).filter((one) => names.includes(one.name)).map((one) => one.startBeat).sort((a, b) => a - b);
  const glows = (seed: number, kind: string) => startsOf(seed, kind, ['lightning.glow']);
  /** The beats that swell: each glow's and each strike's (a strike is "a glow first", 3.8). */
  const flashes = (seed: number, kind: string) => startsOf(seed, kind, ['lightning.glow', 'lightning.strike']);

  it('the 32 beats of thunderstorm and of tornado, full motion beside the ask', () => {
    // Full motion, as it stood on main ca95d560c (the same two rows there, MEASURED Dec 16, 2026).
    expect(row('thunderstorm', false)).toBe('Gg....Gg.....Gg..Gg.Ss..Gg......');
    expect(row('tornado', false)).toBe('.Uuu.............Gg....G#uuGg...');
    // The ask: a swell where each glow stood and where the strike stood (beat 20), no stroke and no bolt; and tornado, whose block keeps no glow (3.19), holds nothing.
    expect(row('thunderstorm', true)).toBe('Ww....Ww.....Ww..Ww.Ww..Ww......');
    expect(flashes(SEED, 'thunderstorm')).toEqual([0, 6, 13, 17, 20, 24]);
    expect(row('tornado', true)).toBe('................................');
  });

  it('under the ask every glow and every strike of the full schedule is one swell on its own beat, 2 beats long, none over another, on every seed', () => {
    for (const seed of SEEDS) {
      const slow = motion.slowGlowsOf(seed, 'thunderstorm', true);
      const starts = slow.map((one) => one.startBeat).sort((a, b) => a - b);
      expect(starts, `seed ${seed}`).toEqual(flashes(seed, 'thunderstorm'));
      expect(slow.length).toBe(6);
      expect(glows(seed, 'thunderstorm').length).toBe(5);
      expect(slow.every((one) => one.name === 'lightning.swell' && one.lengthBeats === 2)).toBe(true);
      // None runs into the next, going round the schedule.
      starts.forEach((start, n) => expect((starts[(n + 1) % starts.length]! - start + BEATS) % BEATS, `seed ${seed}, the swell of beat ${start}`).toBeGreaterThanOrEqual(2));
    }
  });

  it('under the ask no frame of thunderstorm holds a glow, a strike or a gust, and a swell is handed as the schedule hands an event', () => {
    const found = new Set<string>();
    for (let b = 0; b < SCHEDULE; b += FRAME) for (const one of at(b, { kind: 'thunderstorm', reducedMotion: true })) {
      found.add(one.name);
      expect(one).toMatchObject({ name: 'lightning.swell', strength: 1, by: 'schedule', fade: false, on: 'thunderstorm' });
      expect(one.share).toBeGreaterThanOrEqual(0);
      expect(one.share).toBeLessThan(1);
    }
    expect([...found]).toEqual(['lightning.swell']);
  });

  it('only a kind whose block says more keeps a slow glow: thunderstorm alone, and tornado none', () => {
    for (const kind of Object.keys(motion.KIND_EVENT_LINES)) expect(motion.slowGlowsOf(SEED, kind, true).length, kind).toBe(kind === 'thunderstorm' ? 6 : 0);
    expect(glows(SEED, 'tornado').length).toBe(3);
    expect(motion.slowGlowsOf(SEED, null, true)).toEqual([]);
  });

  it('without the ask no kind is handed a swell, and every full schedule stands as it stood on main ca95d560c', () => {
    let sum = 0;
    let count = 0;
    for (const kind of Object.keys(motion.KIND_EVENT_LINES)) {
      expect(motion.slowGlowsOf(SEED, kind, false)).toEqual([]);
      for (let beat = 0; beat < BEATS; beat += 1) expect(at(motion.barsOfBeats(beat), { kind }).some((one) => one.name === 'lightning.swell'), `${kind} beat ${beat}`).toBe(false);
      for (const seed of [SEED, 1, 7920, 15839]) for (const one of motion.eventSchedule(seed, `showcase:${kind}`, motion.linesFor(kind, false))) {
        count += 1;
        sum = (sum * 31 + one.startBeat * 7 + one.name.length + one.lengthBeats * 13) % 1000000007;
      }
    }
    // The same two numbers on main ca95d560c (MEASURED Dec 16, 2026, by the same sum there).
    expect([count, sum]).toEqual([832, 60731513]);
  });

  it('a move holds a swell off as it holds the schedule off, and the film\'s cues bring none', () => {
    const [first, second] = flashes(SEED, 'thunderstorm');
    const spec = motion.MOVES['kind-to-kind'];
    const move: motion.EventMove = { startBars: motion.barsOfBeats(second! - 1), endBars: motion.barsOfBeats(second! + 1), spec, fromKind: 'thunderstorm', toKind: 'thunderstorm', reduced: true };
    const swells = (bars: number, more: Partial<motion.EventsInput> = {}) => at(bars, { kind: 'thunderstorm', reducedMotion: true, ...more }).filter((one) => one.name === 'lightning.swell');
    expect(swells(motion.barsOfBeats(second!)).length).toBe(1);
    expect(swells(motion.barsOfBeats(second!), { moves: [move] })).toEqual([]);
    expect(swells(motion.barsOfBeats(second! + 1), { moves: [move] })).toEqual([]);
    expect(swells(motion.barsOfBeats(first!), { moves: [move] }).length).toBe(1);
    expect(swells(motion.barsOfBeats(first!), { cues: [] })).toEqual([]);
  });
});
