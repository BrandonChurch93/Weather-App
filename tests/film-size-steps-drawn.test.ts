// The film's three changes of size as the app draws them (the film seat, D3477, Dec 18, 2026, by the lead's word of
// 12:12 PM MT, for the lab; look only, not passed).
//
// Through a change of size the film's pane is not the shot state's: the film hands the step to the app as a fitted
// move and the pane takes the shape of the app's own frame. The app's frame goes from one size to the other as the
// move's camera does (src/capture/drawn.ts, `setMove`: `moverNumber`). This file walks that same sum on every film
// frame of the three steps, so it holds the width of the picture that is drawn, not the shot state's.
//
// WRONG FOUND on drawn frames (MEASURED Dec 18, 10:49 AM MT, 16 stills): in the two steps where the hour ring comes or
// goes the frame travelled in the room alone, half of the move, and stood for the other half: film frames 5932 to
// 5966 (the ring coming, the frame already at the iPad's size) and 6171 to 6205 (the ring leaving, the frame still at
// the phone's size), 34 frames each. Mended in the fitted move alone (src/motion/settings.ts, `SIZE_FIT.travelShare`;
// src/motion/moves.ts, `sizeMove`): the frame, the camera and the parts travel through the whole move. Only the film's
// page hands `fit` (tests/film-size-fit.test.ts; tests/stage-size-fit.test.ts, "without fit nothing differs").

import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import * as motion from '../src/motion';
import { SIZE_FIT, SIZE_RING } from '../src/motion/settings';

const g = globalThis as Record<string, unknown>;
g.__FILM_BLOCK__ = JSON.parse(readFileSync('config/showcase.json', 'utf8')).film;
g.__FILM_RECORDED__ = ['20261206T0001Z'];

const config = loadConfig();
const shown = (path: string): motion.Shown => {
  const address = parseAddress(`${path}${path.includes('?') ? '&' : '?'}mode=capture`, config);
  return { address, layout: (address.size.name ?? 'desktop') as Layout };
};

const STEPS = ['closeups:desktop', 'closeups:ipad', 'return:hand'] as const;
/** A frame of a step: the width of the app's frame on the film's frame, film px, and the beat of the ring's clock (null: no fitted move runs). */
interface Drawn { frame: number; width: number; ring: number | null }
interface Step { cue: string; from: number; to: number; fitted: boolean; frames: Drawn[] }
let steps: Step[];

beforeAll(async () => {
  const moves = await import('../src/film/moves');
  const timeline = await import('../src/film/timeline');
  const settings = await import('../src/film/settings');
  const cues = [...timeline.CUTLIST.cues].sort((a, b) => a.frame - b.frame);
  steps = STEPS.map((cue) => {
    const at = cues.findIndex((one) => one.id === cue), from = cues[at].frame, to = cues[at + 1].frame;
    const move = moves.moveAt(from)!;
    expect([move.cue, move.what, move.fit, move.lengthBeats], cue).toEqual([cue, 'size', true, 2]);
    // As src/capture/drawn.ts, `setMove`: one mover for the step, and the frame's two sides by the mover's own number.
    const mover = motion.moverOfMove(shown(move.from), shown(move.to), move.startedAtBars, { lengthBeats: move.lengthBeats!, fit: true });
    const spec = mover.legs[0].move;
    const frames: Drawn[] = [];
    for (let frame = from; frame <= to; frame += 1) {
      const bars = frame === to ? move.startedAtBars + move.lengthBeats! / 4 : moves.motionBars(frame);
      const wide = motion.moverNumber(mover, bars, (one) => one.address.size.width!);
      const high = motion.moverNumber(mover, bars, (one) => one.address.size.height!);
      const moving = motion.moveNow(mover, bars);
      // The pane keeps the page's height and takes the frame's shape.
      frames.push({ frame, width: (settings.FILM_PAGE.height * wide) / high, ring: moving && spec.fitted ? motion.ringClock(spec, moving.state).beat : null });
    }
    return { cue, from, to, fitted: spec.fitted === true, frames };
  });
});

const gains = (frames: Drawn[]): number[] => frames.slice(1).map((one, i) => one.width - frames[i].width);
const tenth = (value: number): number => Math.round(value * 10) / 10;

describe('the three changes of size as drawn', () => {
  it('each goes from its size to the next between its two cues: 1920, 1546.2, 498.2 and 1920 film px wide', () => {
    const ends = steps.map((step) => [step.cue, step.from, step.to, tenth(step.frames[0].width), tenth(step.frames[step.frames.length - 1].width)]);
    expect(ends).toEqual([['closeups:desktop', 5897, 5966, 1920, 1546.2], ['closeups:ipad', 5966, 6034, 1546.2, 498.2], ['return:hand', 6171, 6240, 498.2, 1920]]);
    // The ring comes in the first and goes in the last; the middle one has it at both ends and is the plain re-flow.
    expect(steps.map((step) => step.fitted)).toEqual([true, false, true]);
  });

  it('the picture does not stand inside a step: from its 4th frame to its 4th from last every frame is a film px or more from the one before, one way only (before: 34 frames of no change in each step with a ring)', () => {
    for (const step of steps) {
      const moved = gains(step.frames);
      const way = Math.sign(step.frames[step.frames.length - 1].width - step.frames[0].width);
      const inside = moved.slice(3, moved.length - 3).map((gain) => gain * way);
      expect(Math.min(...inside), step.cue).toBeGreaterThanOrEqual(1);
      for (const gain of moved) expect(gain * way, step.cue).toBeGreaterThanOrEqual(0);
    }
  });

  it('each step starts from rest and ends at rest, so the joins on 44.1, 44.3, 45.1, 46.1 and 46.3 carry no jump: the first and the last frame of a step move under 2 film px', () => {
    for (const step of steps) {
      const moved = gains(step.frames).map(Math.abs);
      expect(moved[0], step.cue).toBeLessThan(2);
      expect(moved[moved.length - 1], step.cue).toBeLessThan(2);
    }
    // 44.3: one step ends and the next begins on the same frame, at the iPad's size.
    expect(steps[0].to).toBe(steps[1].from);
    expect(steps[0].frames[steps[0].frames.length - 1].width).toBeCloseTo(steps[1].frames[0].width, 9);
  });

  it('no frame changes speed by a jump: each step is one swell, its fastest frame 1.5 times its mean, and the last widening is under 32 film px a frame (before: 62)', () => {
    for (const step of steps) {
      const moved = gains(step.frames), n = step.frames.length - 1, whole = Math.abs(step.frames[n].width - step.frames[0].width);
      const most = Math.max(...moved.map(Math.abs));
      const jolt = Math.max(...moved.slice(1).map((gain, i) => Math.abs(gain - moved[i])));
      // A swell is 3x^2 - 2x^3: its speed is at most 1.5 of the mean and its change of speed at most 6 of whole / n^2 (the
      // cue stands a part of a frame off a whole frame, so a little is given).
      expect(most, step.cue).toBeLessThanOrEqual((1.56 * whole) / n);
      expect(most, step.cue).toBeGreaterThan((1.4 * whole) / n);
      expect(jolt, step.cue).toBeLessThanOrEqual((6.6 * whole) / (n * n));
    }
    expect(Math.max(...gains(steps[2].frames))).toBeLessThan(32);
  });

  it('the ring still comes and goes on its own clock: its room is the half it was, and the clock never turns back', () => {
    const [comes, , goes] = steps;
    const room = 2 * SIZE_FIT.roomShare, perBeat = (comes.to - comes.from) / 2;
    const at = (step: Step, beat: number): number => step.frames[Math.round(beat * perBeat)].ring!;
    // Coming: nothing of the ring in the room, the move's first half.
    expect(at(comes, 0)).toBe(0);
    expect(at(comes, room)).toBeGreaterThan(SIZE_RING.room - 0.1);
    expect(at(comes, room)).toBeLessThan(SIZE_RING.room + 0.15);
    // Leaving, the clock is read the other way round (src/motion/moves.ts, `ringClock`): the ring is gone where the room begins, the move's last half.
    expect(at(goes, 0)).toBe(0);
    expect(at(goes, 2 - room)).toBeGreaterThan(SIZE_RING.beats - SIZE_RING.room - 0.1);
    expect(at(goes, 2 - room)).toBeLessThan(SIZE_RING.beats - SIZE_RING.room + 0.1);
    for (const step of [comes, goes]) for (let i = 1; i < step.frames.length - 1; i += 1) expect(step.frames[i].ring!, `${step.cue} ${step.frames[i].frame}`).toBeGreaterThan(step.frames[i - 1].ring!);
  });
});
