// PRESSURE'S NEEDLE WITH REDUCED MOTION (kit/spec/MOTION.md 6.3, Reduced motion: "`needle.tap` becomes a 1-beat fade to the new angle"). Lines of the
// small things' builder, Dec 12, 2026 (src/scenes/pressure/alive.ts, `needleFadeShare`, `needleFaded`; settings: NEEDLE_FADE).

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BEATS_PER_BAR } from '../src/core/settings';
import type { WorldObject } from '../src/core/frame';
import { NEEDLE_FADE, NEEDLE_TAP } from '../src/scenes/instruments.settings';
import { NEEDLE_ID, NEEDLE_WAS_ID, needleCross, needleFaded, needleFadeShare, needleHeld, needleSeen, needleTurned } from '../src/scenes/pressure/alive';
import { needleTipLights } from '../src/world/small/rodlight';
import { NEEDLE_TIP } from '../src/world/small/settings';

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
    expect(held).toEqual({ deg: 25, fromDeg: 10, atBars: 4, going: [{ deg: 10, seen: 1 }] });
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

  it("crosses unevenly (the lead's ruling D805): the old needle holds whole past the half, the new one comes late and quick, and one always reads strong", () => {
    expect(NEEDLE_FADE).toMatchObject({ holds: 0.625, comes: 0.5, quick: 0.25 });
    const held = needleHeld(needleHeld(null, 10, 0, false, true), 25, 4, false, true)!;
    const at = (part: number) => needleCross(held, 4 + part * BEAT)!;
    // The lab strip's own frames (8:58 PM MT, row B), an eighth of the beat apart.
    for (const part of [0, 0.125, 0.25, 0.375, 0.5]) expect(at(part)).toEqual({ comes: 0, goes: 0 });
    expect(at(0.625).comes).toBeCloseTo(0.5, 12);
    expect(at(0.625).goes).toBe(0);
    expect(at(0.75).comes).toBe(1);
    expect(1 - at(0.75).goes).toBeCloseTo(0.741, 3);
    expect(1 - at(0.875).goes).toBeCloseTo(0.259, 3);
    expect(needleCross(held, 4 + BEAT)).toBeNull();
    expect(needleCross(held, 3.9)).toBeNull();
    expect(needleCross(null, 4)).toBeNull();
    // No step, each way only, and the stronger of the two never under 0.89 of a needle.
    let last = { comes: 0, goes: 0 };
    for (let n = 1; n < 240; n += 1) {
      const now = at(n / 240);
      expect(now.comes).toBeGreaterThanOrEqual(last.comes);
      expect(now.goes).toBeGreaterThanOrEqual(last.goes);
      expect(now.comes - last.comes).toBeLessThan(0.03);
      expect(now.goes - last.goes).toBeLessThan(0.03);
      expect(Math.max(now.comes, 1 - now.goes)).toBeGreaterThan(0.89);
      last = now;
    }
    expect(1 - last.goes).toBeLessThan(0.01);
    expect(last.comes).toBe(1);
  });

  it('never moves the needle: one on the new mark comes, one on the old mark goes, each by the cross', () => {
    const held = needleHeld(needleHeld(null, 10, 0, false, true), 25, 4, false, true)!;
    const frame = [other, needle(25)];
    for (const part of [0, 0.25, 0.5, 0.6, 0.7, 0.9]) {
      const bars = 4 + part * BEAT, cross = needleCross(held, bars)!;
      const out = needleFaded(frame, held, bars);
      expect(out.length).toBe(3);
      expect(out[0]).toBe(other);
      const now = out.find((one) => one.id === NEEDLE_ID)!, was = out.find((one) => one.id === NEEDLE_WAS_ID)!;
      expect(now.at).toEqual(frame[1].at); // on its mark, not turned
      expect(now.arrival).toMatchObject({ way: 'fade', glass: 1, vapour: 1 });
      expect(now.arrival!.opacity).toBeCloseTo(cross.comes, 12);
      expect(now.arrival!.share).toBeCloseTo(needleFadeShare(held, bars)!, 12);
      expect(was.arrival).toMatchObject({ way: 'fade', glass: 1, vapour: 1 });
      expect(was.arrival!.opacity).toBeCloseTo(1 - cross.goes, 12);
      // The one going stands where a needle on the old mark stands.
      const old = needle(10);
      expect(was.part).toBe('pressure-needle');
      expect(was.values.deg).toBe(10);
      expect(was.at.rotation[2]).toBeCloseTo(old.at.rotation[2], 9);
      expect(was.at.position[0]).toBeCloseTo(old.at.position[0], 9);
      expect(was.at.position[1]).toBeCloseTo(old.at.position[1], 9);
    }
  });

  it('leaves the frame alone with no needle, with no fade running, and once the fade is over', () => {
    const held = needleHeld(needleHeld(null, 10, 0, false, true), 25, 4, false, true)!;
    const bare = [other];
    expect(needleFaded(bare, held, 4 + BEAT / 2)).toBe(bare);
    const frame = [needle(25)];
    expect(needleFaded(frame, held, 4 + BEAT)).toBe(frame);
    expect(needleFaded(frame, { deg: 25, fromDeg: 25, atBars: null }, 4 + BEAT / 2)).toBe(frame);
    expect(needleSeen({ deg: 25, fromDeg: 25, atBars: null }, 9)).toEqual([{ deg: 25, seen: 1 }]);
  });

  it('begins a change told in a fade from the dial as it stands: every needle seen then goes from its own share, and nothing steps', () => {
    const first = needleHeld(needleHeld(null, 10, 0, false, true), 25, 4, false, true)!;
    const at = 4 + BEAT * 0.7, before = needleSeen(first, at);
    expect(before.map((one) => one.deg)).toEqual([25, 10]);
    expect(before[0].seen).toBeCloseTo(0.896, 9); // both on the dial, the new one nearly come, the old one just going
    expect(before[1].seen).toBeCloseTo(0.896, 9);
    const second = needleHeld(first, -5, at, false, true)!;
    expect(second).toMatchObject({ deg: -5, fromDeg: 25, atBars: at });
    // The frame of the second change: the dial is as it was the frame before, and the newest needle is not seen yet.
    const frame = [other, needle(-5)], out = needleFaded(frame, second, at);
    const seenAt = (deg: number) => out.filter((one) => one.part === 'pressure-needle' && one.values.deg === deg).reduce((sum, one) => sum + one.arrival!.opacity, 0);
    expect(seenAt(-5)).toBeCloseTo(0, 12);
    expect(seenAt(25)).toBeCloseTo(before[0].seen, 12);
    expect(seenAt(10)).toBeCloseTo(before[1].seen, 12);
    expect(out.map((one) => one.id)).toEqual(['pressure.hub', NEEDLE_ID, NEEDLE_WAS_ID, `${NEEDLE_WAS_ID}.1`]);
    // All the way: the newest only grows, each going one only goes from what it was seen by, both hold while the newest is not yet come, and at the end one whole needle is left.
    let last = { new: 0, a: before[0].seen, b: before[1].seen };
    for (let n = 1; n < 40; n += 1) {
      const then = needleFaded(frame, second, at + (BEAT * n) / 40);
      if (n / 40 <= NEEDLE_FADE.comes) expect(then.find((one) => one.id === NEEDLE_WAS_ID)!.arrival!.opacity).toBeCloseTo(before[0].seen, 12);
      const now = { new: then.find((one) => one.id === NEEDLE_ID)!.arrival!.opacity, a: then.find((one) => one.id === NEEDLE_WAS_ID)?.arrival!.opacity ?? 0, b: then.find((one) => one.id === `${NEEDLE_WAS_ID}.1`)?.arrival!.opacity ?? 0 };
      expect(now.new).toBeGreaterThanOrEqual(last.new);
      expect(now.a).toBeLessThanOrEqual(last.a);
      expect(now.b).toBeLessThanOrEqual(last.b);
      last = now;
    }
    expect(last.new).toBe(1);
    expect(last.a + last.b).toBeLessThan(0.03); // a 40th of the beat before its end
    expect(needleFaded(frame, second, at + BEAT)).toBe(frame);
    // A change told before the new needle shows: it was never seen, so it is not carried on (nothing under `gone` is).
    const early = needleHeld(first, -5, 4 + BEAT * 0.4, false, true)!;
    expect(early.going).toEqual([{ deg: 25, seen: 0 }, { deg: 10, seen: 1 }]);
    expect(needleFaded(frame, early, 4 + BEAT * 0.4).map((one) => one.id)).toEqual(['pressure.hub', NEEDLE_ID, NEEDLE_WAS_ID]);
    // A small change is none; a move running or a still takes the new mark at once with nothing to fade.
    expect(needleHeld(first, 25 + NEEDLE_TAP.least / 2, 6, false, true)!.atBars).toBe(4);
    expect(needleHeld(first, 40, 6, true, true)).toEqual({ deg: 40, fromDeg: 40, atBars: null });
  });

  it("cuts the tip's light with its needle, so tip and body go as one (the lead's term of Dec 12, 2026, 5:28 PM MT)", () => {
    const box = [0.1, 2, 0.1];
    const whole = needleTipLights(box, 0.5, true)[0]!.amount;
    expect(needleTipLights(box, 0.5, true, null, 1)[0]!.amount).toBe(whole);
    expect(needleTipLights(box, 0.5, true, null, 0)).toEqual([]);
    expect(NEEDLE_TIP.fade).toBeGreaterThan(0);
    let last = 0;
    for (const seen of [0.1, 0.3, 0.5, 0.7, 0.9]) {
      const amount = needleTipLights(box, 0.5, true, null, seen)[0]!.amount;
      expect(amount).toBeCloseTo(whole * Math.pow(seen, NEEDLE_TIP.fade), 12);
      expect(amount).toBeGreaterThan(last);
      last = amount;
    }
    expect(readFileSync('src/world/stage/index.ts', 'utf8')).toContain('pass.shared.light?.sunAltitudeDeg, arrival ? arrival.opacity : 1));');
  });

  it('is told apart from the tap: with full motion the change is from where the needle stands', () => {
    const first = needleHeld(needleHeld(null, 10, 0, false), 25, 4, false)!;
    const second = needleHeld(first, -5, 4 + BEAT / 2, false)!;
    expect(second.fromDeg).not.toBe(25);
    expect(second.going).toBeUndefined();
    expect(needleTurned([needle(25)], 0)[0].at.rotation[2]).toBe(-25);
  });
});
