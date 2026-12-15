import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as motion from '../src/motion';
import { BOW } from '../src/world/light/settings';
import { BOW_DARK, BOW_WHOLE, bowRun, bowRunOfClip, type BowRun } from '../src/world/light/bow';
import { MOTION } from '../src/world/shared/motion';

// The bow's run is the runtime's event `bow.shoot` (frame.events), not motion time (the lead's order of Dec 5, 2026,
// 1:21 PM MT; kit/spec/MOTION.md 3.6 and the event's own test in section 11). What a frame alone can say is held
// here: the events the runtime hands at a motion time, and what the bow shows for them.
const FRAME = 1 / 60 / motion.liveSecondsOfBars(1); // bars in one frame at 60 a second
const cue = (atBars: number): motion.FilmCue => ({ name: 'bow.shoot', atBars, lengthBeats: null, on: 'rainbow' });
const events = (bars: number, more: Partial<motion.EventsInput> = {}) => motion.eventsOfFrame({ seed: 1, kind: 'rainbow', motionBars: bars, moves: [], cues: null, reducedMotion: false, ...more });
const shown = (bars: number, more: Partial<motion.EventsInput> = {}, arriving = false): BowRun => bowRun(events(bars, more), arriving);
// The bow as it was keyed on motion time before (bow.shoot at bar 0, beat 0 of the test clip).
const byMotionTime = (bars: number): BowRun => {
  const beats = bars * MOTION.beatsPerBar, ease = (x: number) => 1 - (1 - x) * (1 - x);
  if (bars < 0) return { lit: 0, head: 0, bright: 0 };
  return { lit: ease(Math.min(Math.max(beats, 0), 1)), head: beats < 1 ? 1 : Math.max(0, 1 - (beats - 1) * 4), bright: beats >= 1 ? 1 + BOW.landBoost * (1 - ease(Math.min(beats - 1, 1))) : 1 };
};

describe('the bow reads the runtime\'s event bow.shoot', () => {
  it('with the cue at bar 0 it runs as it did on motion time, to the last bit, on every frame of ten seconds', () => {
    for (let n = 0; n < 600; n++) expect(shown(n * FRAME, { cues: [cue(0)] })).toEqual(byMotionTime(n * FRAME));
    for (let n = 0; n < 600; n++) expect(bowRunOfClip(n * FRAME * MOTION.beatsPerBar, BOW.shoot.clipBeats)).toEqual(byMotionTime(n * FRAME));
  });

  it('with no cue and no move the bow stands whole at rest from frame 0, no head', () => {
    // The natural schedule holds no bow.shoot: the bow is there.
    for (const n of [0, 30, 60, 240, 480]) {
      expect(events(n * FRAME).some((one) => one.name === 'bow.shoot')).toBe(false);
      expect(shown(n * FRAME)).toEqual(BOW_WHOLE);
    }
    expect(bowRun(undefined, false)).toEqual(BOW_WHOLE);
  });

  it('with the cue at bar 2 nothing of the bow is lit before the launch beat, and it launches on it', () => {
    for (let n = 0; n < 480; n++) {
      const list = events(n * FRAME, { cues: [cue(2)] });
      expect(list.filter((one) => one.name === 'bow.shoot')).toEqual([{ name: 'bow.shoot', share: 0, startBars: 2, strength: 1, by: 'cue', fade: false, on: 'rainbow', waiting: true }]);
      expect(bowRun(list, false)).toEqual(BOW_DARK);
    }
    expect(shown(2, { cues: [cue(2)] })).toEqual({ lit: 0, head: 1, bright: 1 });
    expect(events(2, { cues: [cue(2)] })[0].waiting).toBeUndefined();
  });

  it('section 11, from the frame alone: the lit length never shrinks, the head ends with the landing, the brightness is at rest 2 beats after the launch', () => {
    let lit = 0;
    const launch = 2, beat = 1 / MOTION.beatsPerBar;
    for (let n = 0; n < 1200; n++) {
      const run = shown(n * FRAME, { cues: [cue(launch)] });
      expect(run.lit).toBeGreaterThanOrEqual(lit);
      lit = run.lit;
      expect(run.bright).toBeLessThanOrEqual(1 + BOW.landBoost);
    }
    // The head reaches the end on the beat after the launch (the lit share is whole there) and is gone a quarter beat on.
    expect(shown(launch + beat - FRAME, { cues: [cue(launch)] }).lit).toBeGreaterThan(0.999);
    expect(shown(launch + beat, { cues: [cue(launch)] })).toEqual({ lit: 1, head: 1, bright: 1 + BOW.landBoost });
    expect(shown(launch + beat * (1 + BOW.shoot.headGoneShare), { cues: [cue(launch)] }).head).toBe(0);
    // Back at its resting brightness within one frame of 2 beats after the launch, and there from then on.
    expect(shown(launch + 2 * beat - FRAME, { cues: [cue(launch)] }).bright).toBeLessThan(1.001);
    expect(shown(launch + 2 * beat, { cues: [cue(launch)] })).toEqual(BOW_WHOLE);
    expect(shown(launch + 2 * beat + FRAME, { cues: [cue(launch)] })).toEqual(BOW_WHOLE);
  });

  it('in a move that brings the rainbow there is no bow before the launch, and it is at rest as the move ends', () => {
    const spec = motion.MOVES['kind-to-kind'];
    const move: motion.EventMove = { startBars: 4, endBars: 4 + motion.barsOfBeats(spec.lengthBeats), spec, fromKind: 'thunderstorm', toKind: 'rainbow', reduced: false };
    const launch = move.endBars - motion.barsOfBeats(spec.lengthBeats - motion.bowLaunchBeat(spec));
    expect(shown(launch - FRAME, { moves: [move] }, true)).toEqual(BOW_DARK);
    expect(shown(launch, { moves: [move] }, true)).toEqual({ lit: 0, head: 1, bright: 1 });
    expect(shown(move.endBars, { moves: [move] }, false)).toEqual(BOW_WHOLE);
  });

  it('under reduced motion it is a fade: the lit length whole from the first frame, no head, only the brightness rising over the event\'s length', () => {
    const spec = motion.MOVES['kind-to-kind'];
    const move: motion.EventMove = { startBars: 4, endBars: 4 + motion.barsOfBeats(spec.lengthBeats), spec, fromKind: 'thunderstorm', toKind: 'rainbow', reduced: true };
    expect(shown(move.endBars - FRAME, { moves: [move], reducedMotion: true }, true)).toEqual(BOW_DARK);
    let bright = -1;
    for (let n = 0; n * FRAME < motion.barsOfBeats(2); n++) {
      const run = shown(move.endBars + n * FRAME, { moves: [move], reducedMotion: true });
      expect(run.lit).toBe(1);
      expect(run.head).toBe(0);
      expect(run.bright).toBeGreaterThan(bright);
      bright = run.bright;
    }
    expect(shown(move.endBars, { moves: [move], reducedMotion: true }).bright).toBe(0);
    expect(shown(move.endBars + motion.barsOfBeats(2), { moves: [move], reducedMotion: true })).toEqual(BOW_WHOLE);
    // A cued bow under reduced motion is told to fade too, and waits dark.
    expect(events(2.1, { cues: [cue(2)], reducedMotion: true })[0]).toMatchObject({ fade: true });
    expect(shown(1, { cues: [cue(2)], reducedMotion: true })).toEqual(BOW_DARK);
  });

  it('only bow.shoot waits: no other cue is handed before its start', () => {
    const gust: motion.FilmCue = { name: 'gust', atBars: 2, lengthBeats: null, on: 'rainbow' };
    expect(events(0, { cues: [gust] })).toEqual([]);
    expect(events(0, { cues: [gust, cue(2)] }).map((one) => one.name)).toEqual(['bow.shoot']);
    // After its end nothing waits either: the bow is there.
    expect(events(3, { cues: [cue(2)] })).toEqual([]);
  });

  it('is read in the pipeline from frame.events, not from motion time', () => {
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('bowRun(frame.events, arriving)');
    expect(pipeline).toContain('bowU.uBowState.value.set(run.lit, alt <= 0 ? 0 : BOW.strength * run.bright * (1 + BOW.shimmer * Math.sin(2 * Math.PI * p)), alt <= 0 ? 0 : run.head, sunDir.x < 0 ? 1 : -1);');
    expect(pipeline).not.toContain('bow.shoot fires at bar 0, beat 0 of the test clip');
    // LAB (Dec 15, 2026): an arriving event takes the sculpture's glass share as a leaving one of the same kind does; only a leaving event of a move to another kind keeps the event alone.
    expect(pipeline).toContain("const bowSeen = arrival && (!bowShoot || bowShoot.leaving !== true || airMove.kindTo == null || airMove.kindTo === 'rainbow') ? Math.min(Math.max(arrival.glass * arrival.opacity, 0), 1) : 1");
  });
});
