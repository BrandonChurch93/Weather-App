// The land under a glass cloud by the fall the stage holds in the frame (src/world/land/cross.ts, `fallStaged`, `fallThere`).
import { describe, expect, it } from 'vitest';
import { FALL_STAGED, fallStaged, fallThere } from '../src/world/land/cross';
import { FALL_PARTS } from '../src/scenes/map/settings';
import { BORN_STARTED_VALUE, BORN_STOPPED_VALUE, FALL_HELD_BEATS } from '../src/scenes/settings';

describe('the fall staged in a frame', () => {
  it('names the stage\'s own parts, values and hold', () => {
    expect([...FALL_STAGED.parts]).toEqual([...FALL_PARTS]);
    expect(FALL_STAGED.started).toBe(BORN_STARTED_VALUE);
    expect(FALL_STAGED.stopped).toBe(BORN_STOPPED_VALUE);
    expect(FALL_STAGED.heldBeats).toBe(FALL_HELD_BEATS);
  });
  it('is none with no fall in the frame and whole with one as staged', () => {
    expect(fallStaged([])).toBe(0);
    expect(fallStaged([{ part: 'map-clouds', values: {} }, { part: 'sky' }])).toBe(0);
    for (const part of FALL_PARTS) expect(fallStaged([{ part: 'map-clouds', values: {} }, { part, values: {} }])).toBe(1);
  });
  it('comes with a started fall and goes with a stopped one over the hold, with no step', () => {
    const at = (key: string, beats: number): number => fallStaged([{ part: 'rain', values: { [key]: beats } }]);
    expect(at(BORN_STARTED_VALUE, 0)).toBe(0);
    expect(at(BORN_STARTED_VALUE, FALL_HELD_BEATS / 2)).toBeCloseTo(0.5, 12);
    expect(at(BORN_STARTED_VALUE, FALL_HELD_BEATS * 3)).toBe(1);
    expect(at(BORN_STOPPED_VALUE, 0)).toBe(1);
    expect(at(BORN_STOPPED_VALUE, FALL_HELD_BEATS / 4)).toBeCloseTo(0.75, 12);
    expect(at(BORN_STOPPED_VALUE, FALL_HELD_BEATS)).toBe(0);
    let last = at(BORN_STOPPED_VALUE, 0);
    for (let i = 1; i <= 60; i++) { const now = at(BORN_STOPPED_VALUE, (FALL_HELD_BEATS * i) / 60); expect(last - now).toBeLessThan(0.02); expect(now).toBeLessThanOrEqual(last); last = now; }
  });
  it('takes the most of the falls in the frame', () => {
    expect(fallStaged([{ part: 'rain', values: { [BORN_STOPPED_VALUE]: FALL_HELD_BEATS } }, { part: 'snow', values: {} }])).toBe(1);
  });
});

describe('the fall under a glass cloud, picture or none', () => {
  it('stands by the staged fall where no picture is held', () => {
    expect(fallThere(null, 0, 1)).toBe(1);
    expect(fallThere(null, 1, 0.5)).toBe(0.5);
    expect(fallThere(null, 1, 0)).toBe(0);
  });
  it('stands by the more of the picture and the staged fall, never over 1', () => {
    expect(fallThere(0, 1, 1)).toBe(1);
    expect(fallThere(1, 1, 0)).toBe(1);
    expect(fallThere(0.4, 0.5, 0.1)).toBeCloseTo(0.2, 12);
    expect(fallThere(0.4, 0.5, 0.6)).toBeCloseTo(0.6, 12);
    expect(fallThere(1, 1, 7)).toBe(1);
    expect(fallThere(null, 1, -3)).toBe(0);
  });
});
