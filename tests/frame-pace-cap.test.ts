// Row 471 (the lead's D731, D739 and D829, Dec 12, 2026): the most one live frame takes motion time on follows the
// reader's own steady pace (src/app/hold.ts, `paceCap`). MEASURED before, LIVE WINDOW 667x375, a reader at 1.1 to 1.2
// frames a second: a touch on Map after the cover left Now's page on the screen for 18 s under a tab pill that
// already said Map, and the Map was whole 33 s after the touch; with the cap following the pace, whole at 9.9 s.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PACE_FRAMES, PACE_FRAMES_LEAST, PACE_MOST_SECONDS, PACE_SLACK, createHeldClock, liveAdvance, paceCap } from '../src/app/hold';
import { LIVE_FRAME_CAP_SECONDS, REDUCED_FADE_BEATS } from '../src/motion/settings';

/** The clock's own time after frames at these wall seconds. */
function walked(walls: readonly number[], paced: boolean): number[] {
  let wall = 0;
  const clock = createHeldClock({ seconds: () => wall }, liveAdvance, paced ? paceCap : undefined);
  return walls.map((at) => { wall = at; clock.frame(); return Number(clock.seconds().toFixed(4)); });
}
/** (c) What the stutter of 16 ms and 500 ms by turns gains over the old clock in 40 frames, seconds: MEASURED by this test. */
const STUTTER_GAIN_SECONDS = 0;
/** The same, the stutter begun on its long gap. */
const STUTTER_TURNED_GAIN_SECONDS = 0.4;
const every = (step: number, count: number): number[] => Array.from({ length: count }, (_, index) => Number((index * step).toFixed(4)));

describe('the cap of one frame', () => {
  it('is the kit\'s until the pace can be said, and never under it', () => {
    expect(paceCap([])).toBe(LIVE_FRAME_CAP_SECONDS);
    expect(paceCap(Array.from({ length: PACE_FRAMES_LEAST - 1 }, () => 0.8))).toBe(LIVE_FRAME_CAP_SECONDS);
    expect(paceCap([0.016, 0.017, 0.016, 0.016, 0.017])).toBe(LIVE_FRAME_CAP_SECONDS);
  });
  it('is the middle of the last gaps and a share more, and never over PACE_MOST_SECONDS', () => {
    expect(paceCap([0.4, 0.4, 0.4])).toBeCloseTo(0.4 * PACE_SLACK, 9);
    expect(paceCap([0.4, 0.5, 0.3, 0.4, 0.6])).toBeCloseTo(0.4 * PACE_SLACK, 9);
    expect(paceCap([0.9, 0.9, 0.9, 0.9, 0.9])).toBe(PACE_MOST_SECONDS);
  });
  it('one long gap among short ones does not move it', () => {
    expect(paceCap([0.016, 0.016, 5, 0.016, 0.016])).toBe(LIVE_FRAME_CAP_SECONDS);
  });
});

describe('the picture\'s clock on a live page', () => {
  it('a card at sixty frames a second runs as it did', () => {
    const walls = every(1 / 60, 40);
    expect(walked(walls, true)).toEqual(walked(walls, false));
  });
  it('one long frame on a quick card is still capped at the kit\'s cap', () => {
    const walls = [...every(1 / 60, 10), 3, 3 + 1 / 60];
    const paced = walked(walls, true);
    expect(paced[10] - paced[9]).toBeCloseTo(LIVE_FRAME_CAP_SECONDS, 3);
    expect(paced).toEqual(walked(walls, false));
  });
  it('a reader at 1.2 frames a second: the first frames go by the kit\'s cap, then the clock runs with the wall', () => {
    const step = 1 / 1.2;
    const walls = every(step, 12);
    const paced = walked(walls, true), old = walked(walls, false);
    // As it was: every frame 0.1 s, so 11 frames took motion time on by 1.1 s in 9.2 s of the wall.
    expect(old[11] - old[0]).toBeCloseTo(11 * LIVE_FRAME_CAP_SECONDS, 3);
    for (let index = 1; index <= PACE_FRAMES_LEAST; index += 1) expect(paced[index] - paced[index - 1]).toBeCloseTo(LIVE_FRAME_CAP_SECONDS, 3);
    for (let index = PACE_FRAMES_LEAST + 1; index < walls.length; index += 1) expect(paced[index] - paced[index - 1]).toBeCloseTo(step, 3);
  });
  it('a reader slower than one frame a second goes on by PACE_MOST_SECONDS a frame, no more', () => {
    const paced = walked(every(2.5, 10), true);
    expect(paced[9] - paced[8]).toBeCloseTo(PACE_MOST_SECONDS, 3);
  });
  it('a tab hidden for a minute on a slow reader costs one frame of the pace, not the minute', () => {
    const step = 0.5;
    const walls = [...every(step, 8), 8 * step + 60, 8 * step + 60 + step];
    const paced = walked(walls, true);
    expect(paced[8] - paced[7]).toBeCloseTo(step * PACE_SLACK, 3);
    expect(paced[9] - paced[8]).toBeCloseTo(step, 3);
    expect(PACE_FRAMES).toBeGreaterThanOrEqual(5);
  });
});

// The lead's four lines of D829 (3), each by its letter.
describe('the terms of D829', () => {
  it('(a) on a card at speed a tab hidden for a minute, or one long frame, still adds 0.1 s at most', () => {
    const hidden = walked([...every(1 / 60, 30), 0.5 + 60, 0.5 + 60 + 1 / 60], true);
    expect(hidden[30] - hidden[29]).toBeLessThanOrEqual(LIVE_FRAME_CAP_SECONDS + 1e-9);
    expect(hidden[31] - hidden[30]).toBeCloseTo(1 / 60, 3);
    const long = walked([...every(1 / 60, 30), 0.5 + 0.8, 0.5 + 0.8 + 1 / 60], true);
    expect(long[30] - long[29]).toBeLessThanOrEqual(LIVE_FRAME_CAP_SECONDS + 1e-9);
    // Written down: on a reader already slow (a frame every 0.5 s) the same hidden minute adds one frame of its pace
    // and the share more, 0.75 s, and never over PACE_MOST_SECONDS; the minute itself is never added.
    const slow = walked([...every(0.5, 8), 4 + 60], true);
    expect(slow[8] - slow[7]).toBeCloseTo(0.75, 3);
    expect(slow[8] - slow[7]).toBeLessThanOrEqual(PACE_MOST_SECONDS);
  });
  it('(b) an even slow reader, every gap 2 s, adds 1 s at most a frame', () => {
    const paced = walked(every(2, 12), true);
    for (let index = 1; index < paced.length; index += 1) expect(paced[index] - paced[index - 1]).toBeLessThanOrEqual(PACE_MOST_SECONDS + 1e-9);
    // Written down: the first PACE_FRAMES_LEAST frames go by the kit's cap, every one after by 1 s.
    expect(paced[PACE_FRAMES_LEAST] - paced[0]).toBeCloseTo(PACE_FRAMES_LEAST * LIVE_FRAME_CAP_SECONDS, 3);
    expect(paced[11] - paced[10]).toBeCloseTo(PACE_MOST_SECONDS, 3);
  });
  it('(c) an uneven stutter, 16 ms and 500 ms by turns: the number written down', () => {
    const walls: number[] = [0];
    for (let index = 1; index <= 40; index += 1) walls.push(Number((walls[index - 1] + (index % 2 === 1 ? 0.016 : 0.5)).toFixed(4)));
    const paced = walked(walls, true), old = walked(walls, false);
    // Once the last five gaps are read, the gap before a long frame leaves three short ones of five in the middle, so
    // the long frame is capped at the kit's 0.1 s; the short one after it takes its own 0.016 s. A pair of frames goes
    // on by 0.116 s in 0.516 s of the wall, as it did before the cap followed the pace: this stutter gains nothing.
    expect(paced[40] - paced[20]).toBeCloseTo(10 * (0.016 + LIVE_FRAME_CAP_SECONDS), 3);
    expect(paced[40] - paced[20]).toBeCloseTo(old[40] - old[20], 3);
    // The frames before the fifth gap, written down as they are: the whole run against the old clock.
    expect(Number((paced[40] - old[40]).toFixed(3))).toBe(STUTTER_GAIN_SECONDS);
    // The same stutter begun on its long gap: its fifth gap finds two long ones of four in the middle and goes on by
    // the whole 0.5 s, once; from the fifth gap on, as above.
    const turned: number[] = [0];
    for (let index = 1; index <= 40; index += 1) turned.push(Number((turned[index - 1] + (index % 2 === 1 ? 0.5 : 0.016)).toFixed(4)));
    const pacedTurned = walked(turned, true), oldTurned = walked(turned, false);
    expect(Number((pacedTurned[40] - oldTurned[40]).toFixed(3))).toBe(STUTTER_TURNED_GAIN_SECONDS);
    expect(pacedTurned[40] - pacedTurned[20]).toBeCloseTo(oldTurned[40] - oldTurned[20], 3);
  });
  it('(d) reduced motion: the fade is one beat of the same clock, which at speed runs as it did and never runs ahead of the wall', () => {
    expect(REDUCED_FADE_BEATS).toBe(1);
    const quick = every(1 / 60, 120);
    expect(walked(quick, true)).toEqual(walked(quick, false));
    for (const walls of [every(0.3, 20), every(0.83, 20), every(2, 20), [...every(0.5, 8), 64, 64.5]]) {
      const paced = walked(walls, true);
      for (let index = 1; index < walls.length; index += 1) expect(paced[index] - paced[index - 1]).toBeLessThanOrEqual(walls[index] - walls[index - 1] + 1e-6);
    }
  });
});

// A change of view behind the simple picture (src/app/main.tsx): nobody watches it, so its length is not waited out.
// MEASURED Dec 28, 2026 (software drawing, 393 by 852 at 2, Forecast, Map, Places, Now, Map, Now on the default
// link): a frame drawn part-way through such a move linked 19 programs in one task of 8339 ms; the lead's run on a
// rented Tesla T4 the same evening had one of 6,075 ms.
describe('the picture\'s clock, taken on with no frame drawn', () => {
  it('goes on by what it is passed, in pieces of the kit\'s cap, and the next frame goes on from there', () => {
    let wall = 0;
    const clock = createHeldClock({ seconds: () => wall }, liveAdvance, paceCap);
    clock.frame();
    const from = clock.seconds();
    clock.pass(LIVE_FRAME_CAP_SECONDS);
    expect(clock.seconds() - from).toBeCloseTo(LIVE_FRAME_CAP_SECONDS, 6);
    clock.pass(5);
    expect(clock.seconds() - from).toBeCloseTo(5 + LIVE_FRAME_CAP_SECONDS, 4);
    wall = 0.016;
    clock.frame();
    expect(clock.seconds() - from).toBeCloseTo(5 + LIVE_FRAME_CAP_SECONDS + 0.016, 4);
  });
  it('does nothing before the first frame, while the clock stands, or on a clock that is not stepped by frames', () => {
    let wall = 3;
    const clock = createHeldClock({ seconds: () => wall }, liveAdvance, paceCap);
    clock.pass(1);
    clock.frame();
    const first = clock.seconds();
    clock.hold(first);
    clock.pass(1);
    expect(clock.seconds()).toBe(first);
    const plain = createHeldClock({ seconds: () => wall });
    plain.pass(1);
    expect(plain.seconds()).toBe(3);
  });
  it('is how the page passes a change of view that runs out of sight: nothing of it is tried or drawn', () => {
    const main = readFileSync('src/app/main.tsx', 'utf8');
    const at = main.indexOf('OUT OF SIGHT NO MOVE IS DRAWN');
    expect(at).toBeGreaterThan(0);
    const rule = main.slice(at, main.indexOf('if (visitor && tryDue) {', at));
    expect(rule).toContain('!visitorFrameReady && !handingOver && sceneShown && !covering && (live.moveNow() !== null || live.moveDue())');
    expect(rule).toContain('pictureClock!.pass(LIVE_FRAME_CAP_SECONDS); live.passLive();');
    expect(rule).toContain('wallMs() - from < ARRIVING_TICK_MS');
    // The page arrived at is tried anew before a frame of it is drawn.
    expect(rule).toMatch(/if \(movedUnseen\) \{[^}]*tryDue = true;/);
    expect(rule).not.toContain('drawOne(');
    expect(rule).not.toContain('tryFrame(');
  });
});
