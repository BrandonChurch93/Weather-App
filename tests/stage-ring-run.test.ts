// LAB CELL, the run round as a plain swell (the lead's ruling of Dec 10, 2026, 1:33 PM MT, row 353): the stage hands the head's place
// as a real number of the turn, the swell itself, with no table of whole paces. By the sum on the film's frames: the head's way a frame
// never falls in the run up and never rises in the slow down into the close, it changes between two neighbouring frames by no more than
// the lead's bar on iPad, the bead stands before the head leaves it, and the arc is whole before the first seat begins.
// LAB CELL swell2 (the lead's order of 2:31 PM MT): the run's ease ends AT the join (src/scenes/now/settings.ts, `RING_RUN`), where the
// dress makes the two round ends one tube; the paces are read to the join (after it the head's place is not drawn), the head's way is
// under the lead's 4 px over its last four frames, it stands near the join on two frames at least before it, and the join is no later
// than the film's frame 124.
import { describe, expect, it } from 'vitest';
import { easeOverBeats } from '../src/motion/ease';
import { cameraConfig } from '../src/scenes/camera';
import { RING_CAP, RING_CLOSE, RING_CLOSE_SHARE, RING_ENTRANCE, RING_JOIN_SHARE, RING_RUN } from '../src/scenes/now/settings';
import { arcAt, arcStepOf } from '../src/world/small/index';
import { RING_ARC } from '../src/world/small/settings';
import { readJson } from './helpers';
import type { AppConfig } from '../src/core/config';

const config = readJson<AppConfig>('config/showcase.json');
/** The film's frames to the beat. */
const FILM_PER_BEAT = 30;
/** The lead's bar 1 of 1:33 PM MT: the most the head's travel may change from one frame to the next, CSS px on iPad. */
const PACE_CHANGE_MOST_PX = 2.5;
/** The head's way along the circle for one of the dress's steps, CSS px on iPad: the ring's radius, the head's whole turn, the steps. */
const PX_A_STEP = (cameraConfig(config).ring.ipad.seen!.radiusPx * RING_CLOSE.headTurnDeg * (Math.PI / 180)) / RING_ARC.steps;
/** The head's place in the dress's steps, a real number, as the stage hands it (src/scenes/now/stage.ts, `drawn`) once the bead stands. */
const stepAt = (beat: number): number => {
  const since = beat - RING_ENTRANCE.tubeFrom, land = RING_RUN.landSteps * RING_CAP.stepShare;
  return (RING_CAP.stepShare + (RING_JOIN_SHARE - RING_CAP.stepShare - land) * easeOverBeats('swell', since, RING_RUN.joinBeats - RING_RUN.landBeats / 2) + land * easeOverBeats('swell', since - (RING_RUN.joinBeats - RING_RUN.landBeats), RING_RUN.landBeats)
    + (1 - RING_JOIN_SHARE) * easeOverBeats('swell', since - RING_RUN.joinBeats, RING_ENTRANCE.ringBeats - RING_RUN.joinBeats)) * RING_ARC.steps;
};
/** The step at which the dress joins the ends. */
const JOIN_STEP = RING_JOIN_SHARE * RING_ARC.steps;
/** The lead's bars of 2:31 PM MT, CSS px on iPad: the head's way a frame over its last four frames before the join is under `LAST_WAY_MOST_PX`; on `NEAR_FRAMES` frames at least before the join the head stands within `NEAR_PX` of it (the lead's 10 px of gap less the gap the dress itself leaves between the round ends on the last frame, near 5 px). */
const LAST_WAY_MOST_PX = 4, LAST_FRAMES = 4, NEAR_PX = 5, NEAR_FRAMES = 2;
/** The film's frame of a beat of the move (the walker's: 6 frames before the move). */
const FILM_LEAD = 6, JOIN_FRAME_MOST = 124;
const NEAR = 1e-9;
const falls = (paces: readonly number[]): number[] => paces.flatMap((pace, n) => (n > 0 && n <= paces.indexOf(Math.max(...paces)) && pace < paces[n - 1]! - NEAR ? [n] : []));
const rises = (paces: readonly number[]): number[] => paces.flatMap((pace, n) => (n > paces.lastIndexOf(Math.max(...paces)) && pace > paces[n - 1]! + NEAR ? [n] : []));

describe('the run round as a plain swell', () => {
  it('a step of the dress is the bead\'s share of the arc, and the dress keeps the head\'s place finer than a step', () => {
    expect(Math.round(1 / RING_CAP.stepShare)).toBe(RING_ARC.steps);
    expect(RING_ARC.fine).toBeGreaterThan(1);
  });
  it('on the film\'s frames, whichever way they fall on the run, the head\'s way a frame never falls in the run up, never rises in the slow down, and changes by no more than the bar', () => {
    for (const lag of [0, 0.5 / FILM_PER_BEAT]) {
      const frames = Array.from({ length: Math.ceil(RING_ENTRANCE.ringBeats * FILM_PER_BEAT) + 2 }, (_, n) => stepAt(RING_ENTRANCE.tubeFrom + lag + n / FILM_PER_BEAT));
      // To the join: a frame's way counts while the frame before it stands short of the join, and no further than the join.
      const seen = frames.map((step) => Math.min(step, JOIN_STEP)), paces = seen.slice(1).map((step, n) => (step - seen[n]!) * PX_A_STEP).filter((_, n) => seen[n]! < JOIN_STEP - NEAR);
      expect(falls(paces), `lag ${lag}: ${paces.map((pace) => pace.toFixed(1)).join(' ')}`).toEqual([]);
      expect(rises(paces), `lag ${lag}: ${paces.map((pace) => pace.toFixed(1)).join(' ')}`).toEqual([]);
      const changes = paces.slice(1).map((pace, n) => Math.abs(pace - paces[n]!));
      expect(Math.max(...changes), `lag ${lag}: ${changes.map((change) => change.toFixed(2)).join(' ')}`).toBeLessThanOrEqual(PACE_CHANGE_MOST_PX);
      expect(frames[frames.length - 1]).toBeCloseTo(RING_ARC.steps, 9);
      expect(Math.max(...paces.slice(-LAST_FRAMES)), `lag ${lag}: ${paces.slice(-LAST_FRAMES).map((pace) => pace.toFixed(2)).join(' ')}`).toBeLessThan(LAST_WAY_MOST_PX);
      const rests = seen.filter((step) => step < JOIN_STEP - NEAR).map((step) => (JOIN_STEP - step) * PX_A_STEP);
      expect(rests.filter((rest) => rest < NEAR_PX).length, `lag ${lag}: ${rests.slice(-6).map((rest) => rest.toFixed(1)).join(' ')}`).toBeGreaterThanOrEqual(NEAR_FRAMES);
    }
  });
  it('the run ends at the dress\'s own join, on a whole frame of the film no later than the lead\'s, and the rest of the share is in before the first seat', () => {
    const joinBeat = RING_ENTRANCE.tubeFrom + RING_RUN.joinBeats, joinFrame = FILM_LEAD + joinBeat * FILM_PER_BEAT;
    // Restated Dec 11, 2026 for row 353 B on main (the join's time 1 and the small sculptures' union, settings.ts, `RING_RUN.capsShort` 2 to -0.95; before: the dress
    // said `joined` at the run's end and not a sixteenth of a step short of it): the run ends where the head rests, the two round ends one body by the dress's
    // union (`meet`), a sixteenth of a step short of it too; the dress says `joined` only past it, in the last ticks' part of the share. `stepAt` reads the run
    // alone: the last ticks' part, which the stage starts `marksLeadBeats` before the join, is left at the join here.
    expect(stepAt(joinBeat) / RING_ARC.steps).toBeCloseTo(RING_CLOSE_SHARE, 9);
    expect(arcAt(0, arcStepOf(stepAt(joinBeat) / RING_ARC.steps)).meet).toBeDefined();
    expect(arcAt(0, arcStepOf(stepAt(joinBeat) / RING_ARC.steps) - 1 / RING_ARC.fine).meet).toBeDefined();
    expect(arcAt(0, arcStepOf(stepAt(joinBeat) / RING_ARC.steps)).joined).toBe(false);
    expect(arcAt(0, RING_ARC.steps).joined).toBe(true);
    expect(arcAt(0, arcStepOf(stepAt(joinBeat - 1 / FILM_PER_BEAT) / RING_ARC.steps)).joined).toBe(false);
    expect(joinFrame).toBeCloseTo(Math.round(joinFrame), 9);
    expect(Math.round(joinFrame)).toBeLessThanOrEqual(JOIN_FRAME_MOST);
    expect(RING_RUN.joinBeats).toBeLessThan(RING_ENTRANCE.ringBeats);
    expect(RING_RUN.landBeats).toBeLessThan(RING_RUN.joinBeats);
  });
  it('the head has not left the bead by a step when the bead is whole, and the arc is whole before the first seat', () => {
    const whole = RING_ENTRANCE.ringFrom + RING_ENTRANCE.markFormBeats;
    expect(stepAt(RING_ENTRANCE.tubeFrom)).toBeCloseTo(1, 9);
    expect(stepAt(whole)).toBeLessThan(2);
    expect(stepAt(whole + 1 / FILM_PER_BEAT)).toBeGreaterThan(2);
    expect(RING_ENTRANCE.tubeFrom + RING_ENTRANCE.ringBeats).toBeLessThanOrEqual(RING_ENTRANCE.seatsFrom);
    expect(stepAt(RING_ENTRANCE.seatsFrom)).toBeCloseTo(RING_ARC.steps, 9);
  });
});
