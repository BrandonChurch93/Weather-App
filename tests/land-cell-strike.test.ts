// The Map cell's strike (src/world/land/clouds.ts `cellStrike`; kit/spec/MOTION.md 2.1, 4 `bolt`, 8.2): the cell's light
// swells with each stroke of the screen's own timetable and falls again; between strikes the cell stands as it stood.
import { describe, expect, it } from 'vitest';
import { BEATS_PER_BAR } from '../src/core/settings';
import { lightningTimetable } from '../src/motion/clock';
import { LIGHTNING, strokesOf } from '../src/world/light/lightning';
import { CELL_STRIKE, cellStrike } from '../src/world/land/clouds';

const SEED = 20260618, BEAT_S = 1, SCHEDULE_BEATS = 8 * BEATS_PER_BAR;
const table = lightningTimetable(SEED, CELL_STRIKE.screen, CELL_STRIKE.perSchedule, BEAT_S);
const at = (beat: number, reduced = false, index = 0, of = 1) => cellStrike(SEED, BEAT_S, beat / BEATS_PER_BAR, reduced, index, of);

describe('the Map cell lights with the strokes of the screen\'s timetable', () => {
  it('the timetable gives the strikes asked, each at least the guard\'s gap from the last', () => {
    expect(table.length).toBe(CELL_STRIKE.perSchedule);
    for (let n = 1; n < table.length; n++) expect(table[n]! - table[n - 1]!).toBeGreaterThanOrEqual(LIGHTNING.gap.beats);
  });

  it('between strikes the cell stands as it stood: light `rest`, no swell, no share', () => {
    let rests = 0;
    for (let k = 0; k < SCHEDULE_BEATS * 30; k++) {
      const beat = k / 30;
      if (table.some((start) => beat >= start - 1e-9 && beat < start + CELL_STRIKE.overBeats + 1e-9)) continue;
      expect(at(beat)).toEqual({ light: CELL_STRIKE.rest, swell: 0, share: 0, grown: 0, shape: 0 });
      rests++;
    }
    expect(rests).toBeGreaterThan(SCHEDULE_BEATS * 30 * 0.8);
  });

  it('each stroke lifts the light to its share of `stroke` at its start, and every stroke of a strike is told from the last', () => {
    for (const start of table) {
      const strokes = strokesOf(SEED, LIGHTNING.strike, start / BEATS_PER_BAR);
      expect(strokes.length).toBeGreaterThanOrEqual(LIGHTNING.least);
      for (let k = 0; k < strokes.length; k++) {
        const now = at(start + (strokes[k]!.atS + 1e-6) / BEAT_S); // a hair inside the stroke: the sum of beats is not exact
        expect(now.swell).toBeCloseTo(strokes[k]!.share, 1);
        expect(now.light).toBeCloseTo(CELL_STRIKE.rest + (CELL_STRIKE.stroke - CELL_STRIKE.rest) * now.swell, 12);
        expect(now.share).toBeCloseTo(strokes[k]!.share, 4);
        // just before a later stroke the light has fallen below it: the stroke is seen as its own
        if (k > 0) expect(at(start + (strokes[k]!.atS - 0.01) / BEAT_S).swell).toBeLessThan(now.swell);
      }
    }
  });

  it('the light is back at `rest` when the afterglow has run, well inside the strike\'s beats', () => {
    for (const start of table) {
      const strokes = strokesOf(SEED, LIGHTNING.strike, start / BEATS_PER_BAR), last = strokes[strokes.length - 1]!;
      const gone = start + last.atS / BEAT_S + CELL_STRIKE.tailBeats;
      expect(gone - start).toBeLessThan(CELL_STRIKE.overBeats);
      expect(at(gone + 0.01).light).toBe(CELL_STRIKE.rest);
      expect(at(start + CELL_STRIKE.overBeats + 0.01).light).toBe(CELL_STRIKE.rest);
    }
  });

  it('no second holds more than 3 strokes', () => {
    const starts: number[] = [];
    for (const start of table) for (const stroke of strokesOf(SEED, LIGHTNING.strike, start / BEATS_PER_BAR)) starts.push(start * BEAT_S + stroke.atS);
    for (const from of starts) expect(starts.filter((s) => s >= from && s < from + 1).length).toBeLessThanOrEqual(3);
  });

  it('the light never leaves `rest` to `stroke`, and moves in `steps` steps', () => {
    for (let k = 0; k < SCHEDULE_BEATS * 60; k++) {
      const now = at(k / 60);
      expect(now.light).toBeGreaterThanOrEqual(CELL_STRIKE.rest);
      expect(now.light).toBeLessThanOrEqual(CELL_STRIKE.stroke);
      expect(Math.abs(now.swell * CELL_STRIKE.steps - Math.round(now.swell * CELL_STRIKE.steps))).toBeLessThan(1e-9);
    }
  });

  it('strike n goes to the cell whose index is n by the count of cells, and to no other', () => {
    for (let n = 0; n < table.length; n++) {
      for (let index = 0; index < 2; index++) {
        const now = at(table[n]!, false, index, 2);
        if (n % 2 === index) expect(now.swell).toBeGreaterThan(0);
        else expect(now).toEqual({ light: CELL_STRIKE.rest, swell: 0, share: 0, grown: 0, shape: 0 });
      }
    }
  });

  it('reduced motion: no stroke and no channel; the light swells by `calm` (under 10 in 100) over 2 beats and is back at rest', () => {
    for (const start of table) {
      for (let k = 0; k <= 30; k++) {
        const now = at(start + (k / 30) * CELL_STRIKE.calmBeats * 0.999, true);
        expect(now.swell).toBe(0);
        expect(now.share).toBe(0);
        expect(now.light).toBeGreaterThanOrEqual(CELL_STRIKE.rest);
        expect(now.light).toBeLessThanOrEqual(CELL_STRIKE.rest + CELL_STRIKE.calm + 1e-12);
        expect(CELL_STRIKE.calm).toBeLessThan(0.1);
        expect(CELL_STRIKE.calmBeats).toBe(2);
      }
      expect(at(start + CELL_STRIKE.calmBeats / 2, true).light).toBeCloseTo(CELL_STRIKE.rest + CELL_STRIKE.calm, 9);
      expect(at(start + CELL_STRIKE.calmBeats + 0.01, true).light).toBe(CELL_STRIKE.rest);
    }
  });

  it('the same frame gives the same strike, and the schedule comes round whole', () => {
    for (const start of table) {
      expect(at(start + 0.05)).toEqual(at(start + 0.05));
      expect(at(start + 0.05 + SCHEDULE_BEATS)).toEqual(at(start + 0.05));
    }
  });
});
