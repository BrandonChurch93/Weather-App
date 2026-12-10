// LAB CELL, the run on the dress's grid (the lead's term 1 of Dec 10, 2026, 12:46 PM MT, row 353): the head's steps a frame, by the sum on
// the dress's own steps, never fall in the run up and never rise in the slow down into the close; the bead is whole before the head
// leaves it and the head leaves it on the next frame of the film; the arc is whole before the first seat begins.
import { describe, expect, it } from 'vitest';
import { RING_CAP, RING_ENTRANCE, RING_RUN } from '../src/scenes/now/settings';
import { RING_RUN_PACES, ringRunShare } from '../src/scenes/now/stage';
import { RING_ARC } from '../src/world/small/settings';

/** The film's frames to the beat, and the two ways its frames can fall on the run's grid of 60. */
const FILM_PER_BEAT = 30;
const stepAt = (beat: number): number => Math.round((RING_CAP.stepShare + (1 - RING_CAP.stepShare) * ringRunShare(beat - RING_ENTRANCE.tubeFrom)) * RING_ARC.steps);
const falls = (paces: readonly number[]): number[] => paces.flatMap((pace, n) => (n > 0 && n <= paces.indexOf(Math.max(...paces)) && pace < paces[n - 1]! ? [n] : []));
const rises = (paces: readonly number[]): number[] => paces.flatMap((pace, n) => (n > paces.lastIndexOf(Math.max(...paces)) && pace > paces[n - 1]! ? [n] : []));

describe('the run round on the dress\'s grid', () => {
  it('the paces are whole steps, sum to the arc after the bead, and never fall before the middle nor rise after it', () => {
    expect(Math.round(1 / RING_CAP.stepShare)).toBe(RING_ARC.steps);
    expect(RING_RUN_PACES.length).toBe(Math.round(RING_ENTRANCE.ringBeats * RING_RUN.perBeat));
    expect(RING_RUN_PACES.every((pace) => Number.isInteger(pace) && pace >= 0)).toBe(true);
    expect(RING_RUN_PACES.reduce((sum, pace) => sum + pace, 0)).toBe(RING_ARC.steps - 1);
    expect(falls(RING_RUN_PACES)).toEqual([]);
    expect(rises(RING_RUN_PACES)).toEqual([]);
  });
  it('on the film\'s frames, whichever way they fall on the grid, the head\'s steps a frame never fall in the run up and never rise in the slow down', () => {
    for (const lag of [0, 1 / RING_RUN.perBeat]) {
      const frames = Array.from({ length: Math.ceil(RING_ENTRANCE.ringBeats * FILM_PER_BEAT) + 2 }, (_, n) => stepAt(RING_ENTRANCE.tubeFrom + lag + n / FILM_PER_BEAT));
      const paces = frames.slice(1).map((step, n) => step - frames[n]!);
      expect(falls(paces), `lag ${lag}: ${paces.join(' ')}`).toEqual([]);
      expect(rises(paces), `lag ${lag}: ${paces.join(' ')}`).toEqual([]);
      expect(frames[frames.length - 1]).toBe(RING_ARC.steps);
    }
  });
  it('the bead is whole before the head leaves it, the head leaves it on the film\'s next frame, and the arc is whole before the first seat', () => {
    const whole = RING_ENTRANCE.ringFrom + RING_ENTRANCE.markFormBeats;
    expect(stepAt(whole)).toBe(1);
    expect(stepAt(whole + 1 / FILM_PER_BEAT)).toBe(2);
    expect(RING_ENTRANCE.tubeFrom + RING_ENTRANCE.ringBeats).toBeLessThanOrEqual(RING_ENTRANCE.seatsFrom);
    expect(stepAt(RING_ENTRANCE.seatsFrom)).toBe(RING_ARC.steps);
  });
});
