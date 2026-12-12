// PRESSURE'S NEEDLE WITH REDUCED MOTION (kit/spec/MOTION.md 6.3, Reduced motion: "`needle.tap` becomes a 1-beat fade to the new angle"). Lines of the
// small things' builder, Dec 12, 2026 (src/scenes/pressure/alive.ts, `needleFadeShare`, `needleFaded`; settings: NEEDLE_FADE).

import { describe, expect, it } from 'vitest';
import { BEATS_PER_BAR } from '../src/core/settings';
import type { WorldObject } from '../src/core/frame';
import { NEEDLE_FADE, NEEDLE_TAP } from '../src/scenes/instruments.settings';
import { NEEDLE_ID, NEEDLE_WAS_ID, needleFaded, needleFadeShare, needleHeld, needleTurned } from '../src/scenes/pressure/alive';

const BEAT = 1 / BEATS_PER_BAR;
/** A needle 2 long standing on `deg` (right of up positive), its foot at the origin, as the scene lays it (src/scenes/pressure/index.ts, `radial`). */
const needle = (deg: number): WorldObject => {
  const rad = (deg * Math.PI) / 180;
  return { id: NEEDLE_ID, part: 'pressure-needle', anchor: 'world', at: { position: [Math.sin(rad), Math.cos(rad), 0], rotation: [0, 0, -deg], scale: [1, 1, 1] }, box: [0.1, 2, 0.1], values: { deg, inHg: 30 } } as unknown as WorldObject;
};
const other = { id: 'pressure.hub', part: 'pressure-hub', at: { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [1, 1, 1], values: {} } as unknown as WorldObject;

describe("the needle's fade with reduced motion", () => {
  it('lasts one beat, begins at nothing and ends whole, with no step at either end', () => {
    expect(NEEDLE_FADE.beats).toBe(1);
    const held = needleHeld(needleHeld(null, 10, 0, false, true), 25, 4, false, true)!;
    expect(held).toEqual({ deg: 25, fromDeg: 10, atBars: 4 });
    expect(needleFadeShare(held, 4)).toBe(0);
    expect(needleFadeShare(held, 4 + BEAT / 2)).toBeCloseTo(0.5, 9);
    expect(needleFadeShare(held, 4 + BEAT)).toBeNull(); // over: one whole needle
    expect(needleFadeShare(held, 3.9)).toBeNull();
    expect(needleFadeShare(needleHeld(null, 10, 0, false, true), 1)).toBeNull();
    expect(needleFadeShare(null, 1)).toBeNull();
    let last = 0;
    for (let n = 1; n < 60; n += 1) {
      const share = needleFadeShare(held, 4 + (BEAT * n) / 60)!;
      expect(share).toBeGreaterThan(last);
      expect(share - last).toBeLessThan(0.03); // a 60th of a beat: no jump
      last = share;
    }
    expect(1 - last).toBeLessThan(0.01);
  });

  it('never moves the needle: one on the new mark comes, one on the old mark goes, and together they are one', () => {
    const held = needleHeld(needleHeld(null, 10, 0, false, true), 25, 4, false, true)!;
    const frame = [other, needle(25)];
    for (const share of [0, 0.25, 0.5, 1]) {
      const out = needleFaded(frame, held, share);
      expect(out.length).toBe(3);
      expect(out[0]).toBe(other);
      const now = out.find((one) => one.id === NEEDLE_ID)!, was = out.find((one) => one.id === NEEDLE_WAS_ID)!;
      expect(now.at).toEqual(frame[1].at); // on its mark, not turned
      expect(now.arrival).toMatchObject({ way: 'fade', glass: 1, vapour: 1, opacity: share });
      expect(was.arrival).toMatchObject({ way: 'fade', glass: 1, vapour: 1, opacity: 1 - share });
      expect(now.arrival!.opacity + was.arrival!.opacity).toBeCloseTo(1, 12);
      // The one going stands where a needle on the old mark stands.
      const old = needle(10);
      expect(was.part).toBe('pressure-needle');
      expect(was.values.deg).toBe(10);
      expect(was.at.rotation[2]).toBeCloseTo(old.at.rotation[2], 9);
      expect(was.at.position[0]).toBeCloseTo(old.at.position[0], 9);
      expect(was.at.position[1]).toBeCloseTo(old.at.position[1], 9);
    }
  });

  it('leaves the frame alone with no needle, and with no change of mark', () => {
    const held = needleHeld(needleHeld(null, 10, 0, false, true), 25, 4, false, true)!;
    const bare = [other];
    expect(needleFaded(bare, held, 0.5)).toBe(bare);
    const frame = [needle(25)];
    expect(needleFaded(frame, { deg: 25, fromDeg: 25, atBars: 4 }, 0.5)).toBe(frame);
  });

  it('takes a change told in a fade from the mark that was coming, and a small change as none', () => {
    const first = needleHeld(needleHeld(null, 10, 0, false, true), 25, 4, false, true)!;
    const second = needleHeld(first, -5, 4 + BEAT / 2, false, true)!;
    expect(second).toEqual({ deg: -5, fromDeg: 25, atBars: 4 + BEAT / 2 });
    expect(needleHeld(first, 25 + NEEDLE_TAP.least / 2, 6, false, true)!.atBars).toBe(4);
    // A move running, a still: the new mark at once, nothing to fade.
    expect(needleHeld(first, 40, 6, true, true)).toEqual({ deg: 40, fromDeg: 40, atBars: null });
  });

  it('is told apart from the tap: with full motion the change is from where the needle stands', () => {
    const first = needleHeld(needleHeld(null, 10, 0, false), 25, 4, false)!;
    const second = needleHeld(first, -5, 4 + BEAT / 2, false)!;
    expect(second.fromDeg).not.toBe(25);
    expect(needleTurned([needle(25)], 0)[0].at.rotation[2]).toBe(-25);
  });
});
