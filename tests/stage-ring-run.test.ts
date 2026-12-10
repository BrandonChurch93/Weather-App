// LAB CELL, the run round as a plain swell (the lead's ruling of Dec 10, 2026, 1:33 PM MT, row 353): the stage hands the head's place
// as a real number of the turn, the swell itself, with no table of whole paces. By the sum on the film's frames: the head's way a frame
// never falls in the run up and never rises in the slow down into the close, it changes between two neighbouring frames by no more than
// the lead's bar on iPad, the bead stands before the head leaves it, and the arc is whole before the first seat begins.
import { describe, expect, it } from 'vitest';
import { easeOverBeats } from '../src/motion/ease';
import { cameraConfig } from '../src/scenes/camera';
import { RING_CAP, RING_CLOSE, RING_ENTRANCE } from '../src/scenes/now/settings';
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
const stepAt = (beat: number): number => (RING_CAP.stepShare + (1 - RING_CAP.stepShare) * easeOverBeats('swell', beat - RING_ENTRANCE.tubeFrom, RING_ENTRANCE.ringBeats)) * RING_ARC.steps;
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
      const paces = frames.slice(1).map((step, n) => (step - frames[n]!) * PX_A_STEP);
      expect(falls(paces), `lag ${lag}: ${paces.map((pace) => pace.toFixed(1)).join(' ')}`).toEqual([]);
      expect(rises(paces), `lag ${lag}: ${paces.map((pace) => pace.toFixed(1)).join(' ')}`).toEqual([]);
      const changes = paces.slice(1).map((pace, n) => Math.abs(pace - paces[n]!));
      expect(Math.max(...changes), `lag ${lag}: ${changes.map((change) => change.toFixed(2)).join(' ')}`).toBeLessThanOrEqual(PACE_CHANGE_MOST_PX);
      expect(frames[frames.length - 1]).toBeCloseTo(RING_ARC.steps, 9);
    }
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
