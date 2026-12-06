// The first picture waits for the scene in view (src/app/hold.ts; fault 128, the lead's order of Dec 6, 2026, 1:32 PM MT).
import { describe, expect, it } from 'vitest';
import { createOpeningHold } from '../src/app/hold';
import { HOLD_MOST_BEATS } from '../src/app/settings';

/**
 * A page's ticks as src/app/main.tsx runs them: the first frame is drawn unseen and looked at; while the hold waits
 * a tick draws nothing; from the look that ends it every tick draws and is shown. `wholeAt`: the second the scene is whole.
 */
function page(limitSeconds: number, wholeAt: number, ticks: readonly number[], off = false) {
  let now = 0;
  const hold = createOpeningHold(limitSeconds, () => now, off);
  const drawn: number[] = [];
  const shown: number[] = [];
  for (const at of ticks) {
    now = at;
    if (!hold.open() && hold.asked() && hold.waits(now >= wholeAt)) continue;
    drawn.push(at);
    if (!hold.open() && hold.waits(now >= wholeAt)) continue;
    shown.push(at);
  }
  return { drawn, shown, read: hold.read() };
}
const every = (seconds: number, count: number) => Array.from({ length: count }, (_, i) => i * seconds);

describe('the hold of the first picture', () => {
  it('never holds a page whose scene asks for nothing: its first frame is shown', () => {
    const run = page(4, 0, every(1 / 60, 6));
    expect(run.drawn).toEqual(run.shown);
    expect(run.shown.length).toBe(6);
    expect(run.read).toEqual({ held: false, heldSeconds: 0, ticks: 0, ranOut: false });
  });
  it('draws the first frame unseen, then nothing, until the scene is whole; the first frame shown is drawn after that', () => {
    const ticks = every(0.05, 12);
    const run = page(4, 0.19, ticks);
    expect(run.drawn[0]).toBe(0);
    expect(run.shown[0]).toBeCloseTo(0.2, 9);
    // Between the first frame and the first frame shown nothing is drawn.
    expect(run.drawn.slice(0, 2)).toEqual([0, run.shown[0]]);
    expect(run.shown.every((at) => at >= 0.19)).toBe(true);
    expect(run.read.held).toBe(false);
    expect(run.read.ranOut).toBe(false);
    expect(run.read.heldSeconds).toBeCloseTo(0.2, 9);
    expect(run.read.ticks).toBe(4);
  });
  it('goes on without the part when the longest hold has run out, and says so', () => {
    const run = page(4, 60, every(0.5, 12));
    expect(run.shown[0]).toBe(4);
    expect(run.read).toEqual({ held: false, heldSeconds: 4, ticks: 8, ranOut: true });
    expect(run.shown).toEqual([4, 4.5, 5, 5.5]);
  });
  it('says while it waits that it waits, and for how long so far', () => {
    let now = 0;
    const hold = createOpeningHold(4, () => now);
    expect(hold.read()).toEqual({ held: false, heldSeconds: 0, ticks: 0, ranOut: false });
    expect(hold.open()).toBe(false);
    expect(hold.asked()).toBe(false);
    expect(hold.waits(false)).toBe(true);
    now = 1.5;
    expect(hold.asked()).toBe(true);
    expect(hold.read()).toEqual({ held: true, heldSeconds: 1.5, ticks: 1, ranOut: false });
    expect(hold.waits(true)).toBe(false);
    expect(hold.open()).toBe(true);
    now = 9;
    expect(hold.read()).toEqual({ held: false, heldSeconds: 1.5, ticks: 1, ranOut: false });
    // Once ended it never holds again, whatever the scene asks later (a move to the Map is the move's own).
    expect(hold.waits(false)).toBe(false);
  });
  it('is never held where every tick draws (`gate=off`), nor with no time to hold', () => {
    for (const run of [page(4, 60, every(0.05, 5), true), page(0, 60, every(0.05, 5))]) {
      expect(run.shown).toEqual(run.drawn);
      expect(run.shown.length).toBe(5);
      expect(run.read.held).toBe(false);
    }
  });
  it('holds for 4 beats at most: the beats SCREENS R36 keeps a screen without a word', () => {
    expect(HOLD_MOST_BEATS).toBe(4);
  });
});
