// LAB (row 471, the lead's D731 and D739, Dec 12, 2026): the most one live frame takes motion time on follows the
// reader's own steady pace (src/app/hold.ts, `paceCap`). MEASURED before, LIVE WINDOW 667x375, a reader at 1.1 to 1.2
// frames a second: a touch on Map after the cover left Now's page on the screen for 18 s under a tab pill that
// already said Map, and the Map was whole 33 s after the touch; with the cap following the pace, whole at 9.9 s.
import { describe, expect, it } from 'vitest';
import { PACE_FRAMES, PACE_FRAMES_LEAST, PACE_MOST_SECONDS, PACE_SLACK, createHeldClock, liveAdvance, paceCap } from '../src/app/hold';
import { LIVE_FRAME_CAP_SECONDS } from '../src/motion/settings';

/** The clock's own time after frames at these wall seconds. */
function walked(walls: readonly number[], paced: boolean): number[] {
  let wall = 0;
  const clock = createHeldClock({ seconds: () => wall }, liveAdvance, paced ? paceCap : undefined);
  return walls.map((at) => { wall = at; clock.frame(); return Number(clock.seconds().toFixed(4)); });
}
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
