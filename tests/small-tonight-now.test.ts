// TONIGHT: THE HOUR NOW AND THE OTHERS (kit/spec/MOTION.md 7.3, Supporting: "The sculpture for the hour now is at full strength; the
// others at half the `hover` and half the event rate"; 2.4: `hover`, 1% of the height either way, 1 cycle a loop; 4.4: in a row each
// starts one row-step later; off at small size and with reduced motion). Settings: TONIGHT_NOW. The numbers are read, never typed.
import { describe, expect, it } from 'vitest';
import { piecesOf, type Moment } from '../src/world/small';
import { boltGlow, tonightHover } from '../src/world/small/motion';
import { BOLT_GLOW, TONIGHT_NOW } from '../src/world/small/settings';
import { MOTION } from '../src/world/shared/motion';

const H = 0.2, BARS = MOTION.loopBars, STEPS = 960, JUMP = 0.02;
const over = (at: (bars: number) => number): number[] => Array.from({ length: STEPS }, (_, i) => at((i * BARS) / STEPS));
/** How many times a run of a loop's values rises through its own middle (the loop closed). */
const rises = (run: readonly number[]): number => { const mid = (Math.max(...run) + Math.min(...run)) / 2; return run.filter((v, i) => v > mid && run[(i + run.length - 1) % run.length]! <= mid).length; };

describe('Tonight: the hour now hovers whole and the others at half', () => {
  it('the hour now rises and sinks 1% of its height either way, once a loop, and the loop closes', () => {
    const run = over((bars) => tonightHover(bars, 0, H, true, TONIGHT_NOW.others, false, false));
    expect(Math.max(...run)).toBeCloseTo(MOTION.hoverShare * H, 9);
    expect(Math.min(...run)).toBeCloseTo(-MOTION.hoverShare * H, 9);
    expect(rises(run)).toBe(1);
    expect(tonightHover(BARS, 0, H, true, TONIGHT_NOW.others, false, false)).toBeCloseTo(run[0]!, 12);
  });
  it('every other hour moves by the others\' share of it, half', () => {
    expect(TONIGHT_NOW.others).toBe(0.5);
    for (const bars of [0.1, 0.5, 0.9, 1.3, 1.7]) expect(tonightHover(bars, 0, H, false, TONIGHT_NOW.others, false, false)).toBeCloseTo(TONIGHT_NOW.others * tonightHover(bars, 0, H, true, TONIGHT_NOW.others, false, false), 12);
  });
  it('the hour at i ÷ n of the row stands where the first stood i ÷ n of a loop before: a wave along the row, no two hours of nine at one point', () => {
    for (const n of [9, 5]) for (let i = 0; i < n; i++) expect(tonightHover(0.7 + (i / n) * BARS, i / n, H, false, 1, false, false)).toBeCloseTo(tonightHover(0.7, 0, H, false, 1, false, false), 12);
    const row = Array.from({ length: 9 }, (_, i) => tonightHover(0.3, i / 9, H, false, 1, false, false));
    for (let a = 0; a < 9; a++) for (let b = a + 1; b < 9; b++) if (Math.abs(row[a]! - row[b]!) < 1e-9) expect(Math.sign(tonightHover(0.31, a / 9, H, false, 1, false, false) - row[a]!)).not.toBe(Math.sign(tonightHover(0.31, b / 9, H, false, 1, false, false) - row[b]!));
  });
  it('no hover at small size and none with reduced motion (MOTION 4.4)', () => {
    for (const bars of [0.1, 0.5, 1.2]) {
      expect(tonightHover(bars, 0, H, true, TONIGHT_NOW.others, true, false)).toBe(0);
      expect(tonightHover(bars, 0, H, true, TONIGHT_NOW.others, false, true)).toBe(0);
    }
  });
});

describe('Tonight: the others\' events at half rate', () => {
  it('the bolt\'s glow swells half as often, between the same least and most, and never goes out', () => {
    const whole = over((bars) => boltGlow(bars / BARS)), half = over((bars) => boltGlow(bars / BARS, false, true));
    expect(rises(whole)).toBe((BARS * MOTION.beatsPerBar) / BOLT_GLOW.beatsPerSwell);
    expect(rises(half) * 2).toBe(rises(whole));
    expect(Math.max(...half)).toBeCloseTo(Math.max(...whole), 6);
    expect(Math.min(...half)).toBeCloseTo(BOLT_GLOW.rest, 6);
    expect(boltGlow(1, false, true)).toBeCloseTo(boltGlow(0, false, true), 12);
  });
  it('a falling thing of an hour of the ring comes half as often, at both sizes, and the loop closes', () => {
    for (const [scale, px] of [['medium', 80], ['small', 45]] as const) {
      const lanes = piecesOf('I12', H, scale, px, 'ring')!.find((piece) => piece.lanes)!.lanes!;
      const moment = (loop: number, half: boolean): Moment => ({ loop, px, windMph: null, ...(half ? { half } : {}) });
      const outs = (half: boolean): number => { const run = Array.from({ length: STEPS }, (_, i) => lanes(moment(i / STEPS, half))[1]); return run.filter((pose, i) => { const before = run[(i + STEPS - 1) % STEPS]; return pose && (!before || pose.y > before.y + JUMP); }).length; }; // a start: the thing is out anew, or stands a jump higher than it stood
      expect(outs(false), scale).toBeGreaterThan(0);
      expect(outs(true) * 2, scale).toBe(outs(false));
      const told = (loop: number): string => JSON.stringify(lanes(moment(loop, true)).map((pose) => pose && [pose.x, pose.y, pose.size].map((v) => Math.round(v * 1e6))));
      expect(told(1), scale).toBe(told(0));
      expect(told(1.37), scale).toBe(told(0.37));
    }
  });
});
