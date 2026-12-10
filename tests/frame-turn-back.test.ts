// A change of size that turns back inside a slide (the lead's ruling of Dec 10, 2026, 11:37 AM MT: ONE CLOCK, the
// mover's). The mover starts the move back at the mirror of the instant it turned at (src/motion/mover.ts, `startLeg`;
// tests/stage-turn-back.test.ts holds that), and the frame's clocks read that move's own share and keep no turn of
// their own (src/app/main.tsx, src/ui/frame/slide.ts). What that asks of the frame is held here: the blocks' clocks of
// the way back are the mirror of the way there (src/ui/frame/clocks.ts), so at the turn an hour never seen is not shown
// whole in the next frame, a row still seen is not dropped and a reading stands where it stood. `mirror` restates the
// mover's rule. These lines read the page's clocks alone: no mover, and not the ring's bodies on the canvas.
import { describe, expect, it } from 'vitest';
import { blockClock, furniture, HOURS, rowSeen, seatSeen } from '../src/ui/frame/clocks';

/** The mover's rule: the share (and the place) a move back starts at, from the one the move it turned in stood at. */
const mirror = (ran: number): number => 1 - ran;
const SHARES = [0, 0.02, 0.094, 0.2, 0.286, 0.4, 0.5, 0.63, 0.8, 0.95, 1];
const ROWS = Array.from({ length: HOURS.rows }, (_, row) => row);
const SEATS = Array.from({ length: 12 }, (_, seat) => seat);
const READINGS = ['reading:wind', 'reading:humidity', 'reading:pressure', 'reading:sun'];

describe('the clocks of a step that turns back inside a slide', () => {
  it('the clocks of the two ways are mirrors: a row, a seat and the list\'s furniture read the same at a share one way and at its mirror the other', () => {
    for (const share of SHARES) {
      for (const up of [true, false]) {
        for (const row of ROWS) expect(rowSeen(up, row, share)).toBeCloseTo(rowSeen(!up, row, mirror(share)), 12);
        for (const seat of SEATS) expect(seatSeen(up, seat, share)).toBeCloseTo(seatSeen(!up, seat, mirror(share)), 12);
        expect(furniture(up, share)).toBeCloseTo(furniture(!up, mirror(share)), 12);
      }
    }
  });

  it('at the turn nothing of an hour changes: each hour is seen in the first frame of the move back as it was in the last frame before it', () => {
    const listed = [13, 14, 15, 16, 17, 18];
    const names = ['own:now-mark', 'own:ring', ...Array.from({ length: 12 }, (_, i) => `hour:${13 + i}`)];
    for (const ran of SHARES) {
      for (const [from, to] of [['desktop', 'ipad'], ['ipad', 'desktop']] as const) {
        // The move there ran from `from` to `to` and stood at `ran`; the move back runs from `to` to `from` and begins at its mirror.
        for (const name of names) {
          const before = blockClock(from, to, name, ran, ran, listed);
          const after = blockClock(to, from, name, mirror(ran), mirror(ran), listed);
          // What was the part in view is the part left after the turn, and the other way round.
          expect(after.was ?? 1).toBeCloseTo(before.seen ?? 1, 12);
          expect(after.seen ?? 1).toBeCloseTo(before.was ?? 1, 12);
        }
      }
    }
  });

  it('at the turn a reading stands where it stood, between iPad and Desktop and between iPad and iPhone: its way and its form after the turn are 1 less those before it', () => {
    for (const ran of SHARES) {
      for (const [from, to] of [['desktop', 'ipad'], ['ipad', 'desktop'], ['ipad', 'iphone'], ['iphone', 'ipad']] as const) {
        for (const name of READINGS) {
          const before = blockClock(from, to, name, ran, ran, []);
          const after = blockClock(to, from, name, mirror(ran), mirror(ran), []);
          expect(after.travel).toBeCloseTo(1 - before.travel, 12);
          expect(after.arrange).toBeCloseTo(1 - before.arrange, 12);
          expect(after.across ?? after.travel).toBeCloseTo(1 - (before.across ?? before.travel), 12);
        }
      }
    }
  });

  it('a turn early in the way from Desktop to iPad: the list\'s first row goes on from what was seen of it and no seat of the ring is seen', () => {
    const ran = 0.094;
    const back = mirror(ran);
    // The first row is partly seen at the turn and reads the same in the first frame back.
    expect(rowSeen(false, 0, ran)).toBeGreaterThan(0);
    expect(rowSeen(false, 0, ran)).toBeLessThan(1);
    expect(rowSeen(true, 0, back)).toBeCloseTo(rowSeen(false, 0, ran), 12);
    for (const seat of SEATS) expect(seatSeen(true, seat, back)).toBe(0);
    // A move back that began at share 0 would show the first seat whole and drop the row: the mover's mirror is what keeps them.
    expect(seatSeen(true, 0, 0)).toBe(1);
    expect(rowSeen(true, 0, 0)).toBe(0);
  });

  it('a second turn inside the same slide goes on from where the clocks stand', () => {
    for (const first of SHARES) {
      for (const second of SHARES) {
        // There (Desktop to iPad) to `first`; back from its mirror on to `stoodAt`; there again from the mirror of that.
        const stoodAt = mirror(first) + second * (1 - mirror(first));
        const again = mirror(stoodAt);
        for (const row of ROWS) expect(rowSeen(false, row, again)).toBeCloseTo(rowSeen(true, row, stoodAt), 12);
        for (const seat of SEATS) expect(seatSeen(false, seat, again)).toBeCloseTo(seatSeen(true, seat, stoodAt), 12);
      }
    }
  });
});
