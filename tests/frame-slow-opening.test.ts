// A card that cannot play the opening ends it; a card at speed never does (the lead's D530, Dec 11, 2026;
// src/app/hold.ts, `createSlowOpening`; lab/frame/slow-opening.md).
import { describe, expect, it } from 'vitest';
import { createSlowOpening, OPENING_SLOW_CAPS, OPENING_SLOW_RUN } from '../src/app/hold';
import { LIVE_FRAME_CAP_SECONDS } from '../src/motion/settings';

/** The wall's seconds of `count` frames shown `every` seconds apart, from 0. */
const frames = (count: number, every: number): number[] => Array.from({ length: count }, (_, i) => i * every);
/** Whether any frame of the run made the page end its opening. */
const fired = (walls: number[]): boolean => {
  const slow = createSlowOpening(LIVE_FRAME_CAP_SECONDS);
  return walls.map((wall) => slow.shown(wall)).some(Boolean);
};

describe('the page ends an opening it cannot play', () => {
  it('a card at speed never fires it: 120, 60, 30, 20 and 10 frames a second through 600 frames', () => {
    for (const rate of [120, 60, 30, 20, 10]) expect(fired(frames(600, 1 / rate)), `${rate} a second`).toBe(false);
  });
  it('nor a card at the edge: frames exactly OPENING_SLOW_CAPS caps apart', () => {
    expect(fired(frames(600, OPENING_SLOW_CAPS * LIVE_FRAME_CAP_SECONDS))).toBe(false);
  });
  it('one long frame alone is not it: a tab come back to, among frames at speed', () => {
    const walls = [0, 1 / 60, 2 / 60, 2 / 60 + 40, 2 / 60 + 40 + 1 / 60, 2 / 60 + 40 + 2 / 60];
    expect(fired(walls)).toBe(false);
  });
  it('nor long frames that do not run: slow, at speed, slow, at speed', () => {
    let wall = 0;
    const walls = [wall];
    for (let i = 0; i < 40; i += 1) { wall += i % 2 === 0 ? 3 : 1 / 60; walls.push(wall); }
    expect(fired(walls)).toBe(false);
  });
  it('a card whose frames cost seconds fires it at the frame that ends the run, once', () => {
    const slow = createSlowOpening(LIVE_FRAME_CAP_SECONDS);
    const said = frames(8, 2.4).map((wall) => slow.shown(wall));
    // The first frame has none before it; frames 2 and 3 are each 2.4 s after the one before.
    expect(said.indexOf(true)).toBe(OPENING_SLOW_RUN);
    expect(said.filter(Boolean)).toHaveLength(1);
    expect(slow.cut()).toBe(true);
  });
  it('says nothing before it fired', () => {
    const slow = createSlowOpening(LIVE_FRAME_CAP_SECONDS);
    slow.shown(0);
    slow.shown(2.4);
    expect(slow.cut()).toBe(false);
  });
  it('tells the cover to stay from the first slow frame, and to go after a frame at speed', () => {
    const slow = createSlowOpening(LIVE_FRAME_CAP_SECONDS);
    slow.shown(0);
    expect(slow.slow()).toBe(false);
    slow.shown(2.4);
    expect(slow.slow()).toBe(true);
    slow.shown(2.4 + 1 / 60);
    expect(slow.slow()).toBe(false);
    for (const wall of [5, 8, 11]) slow.shown(wall);
    expect(slow.cut()).toBe(true);
    expect(slow.slow()).toBe(true);
  });
  it('a card at speed is never told to keep its cover past its second frame', () => {
    for (const rate of [120, 60, 30, 20, 10]) {
      const slow = createSlowOpening(LIVE_FRAME_CAP_SECONDS);
      slow.shown(0);
      slow.shown(1 / rate);
      expect(slow.slow()).toBe(false);
    }
  });
});
