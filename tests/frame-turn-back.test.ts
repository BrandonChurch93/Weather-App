// A change of size that turns back inside a slide between iPad and Desktop (the lead's ruling of Dec 10, 2026,
// 10:00 AM MT, item 3; src/ui/frame/slide.ts, `clockShare`). The blocks' clocks of the way back are the mirror of the
// way there (src/ui/frame/clocks.ts), so the move back goes on from the mirror of the share it turned at: an hour never
// seen is not shown whole in the next frame and a row still seen is not dropped. What turns the size back and keeps
// the share turned at is src/app/main.tsx (`slideTurn`); its rule for a second turn is restated here as `turned`.
// These lines read the page's clocks alone. The ring's bodies on the canvas are the stage's and are not read here.
import { describe, expect, it } from 'vitest';
import { blockClock, furniture, HOURS, rowSeen, seatSeen } from '../src/ui/frame/clocks';
import { clockShare, type SlideNow } from '../src/ui/frame/slide';

type Layout = SlideNow['from'];
const now = (from: Layout, share: number, back?: number): SlideNow => ({ from, way: share, share, ...(back === undefined ? {} : { back }) });
/** main.tsx's rule: the number a move back carries, from the one the move left carried (null: none) and the share it turned at. */
const turned = (before: number | null, ran: number): number => (before === null ? ran : 1 - before * (1 - ran));
const SHARES = [0, 0.02, 0.094, 0.2, 0.286, 0.4, 0.5, 0.63, 0.8, 0.95, 1];
const ROWS = Array.from({ length: HOURS.rows }, (_, row) => row);
const SEATS = Array.from({ length: 12 }, (_, seat) => seat);

describe('the clocks of a step that turns back inside a slide', () => {
  it('a step that does not turn back reads the move\'s own share, between every two layouts', () => {
    for (const share of SHARES) {
      expect(clockShare(now('ipad', share), 'desktop')).toBe(share);
      expect(clockShare(now('desktop', share), 'ipad')).toBe(share);
      expect(clockShare(now('ipad', share), 'iphone')).toBe(share);
      expect(clockShare(now('iphone', share), 'ipad')).toBe(share);
    }
  });

  it('a turn back between two layouts that are not iPad and Desktop reads the move\'s own share', () => {
    for (const share of SHARES) {
      expect(clockShare(now('ipad', share, 0.3), 'iphone')).toBe(share);
      expect(clockShare(now('iphone', share, 0.3), 'ipad')).toBe(share);
      expect(clockShare(now('desktop', share, 0.3), 'iphone')).toBe(share);
    }
  });

  it('between iPad and Desktop the move back begins at the mirror of the share turned at, ends at 1 and never runs backward', () => {
    for (const ran of SHARES) {
      for (const [from, to] of [['ipad', 'desktop'], ['desktop', 'ipad']] as const) {
        expect(clockShare(now(from, 0, ran), to)).toBeCloseTo(1 - ran, 12);
        expect(clockShare(now(from, 1, ran), to)).toBe(1);
        let last = -1;
        for (const share of SHARES) {
          const at = clockShare(now(from, share, ran), to);
          expect(at).toBeGreaterThanOrEqual(last);
          expect(at).toBeGreaterThanOrEqual(0);
          expect(at).toBeLessThanOrEqual(1);
          last = at;
        }
      }
    }
  });

  it('the clocks of the two ways are mirrors: a row, a seat and the list\'s furniture read the same at a share one way and at its mirror the other', () => {
    for (const share of SHARES) {
      for (const up of [true, false]) {
        for (const row of ROWS) expect(rowSeen(up, row, share)).toBeCloseTo(rowSeen(!up, row, 1 - share), 12);
        for (const seat of SEATS) expect(seatSeen(up, seat, share)).toBeCloseTo(seatSeen(!up, seat, 1 - share), 12);
        expect(furniture(up, share)).toBeCloseTo(furniture(!up, 1 - share), 12);
      }
    }
  });

  it('at the turn nothing of an hour changes: each hour is seen in the first frame of the move back as it was in the last frame before it', () => {
    const listed = [13, 14, 15, 16, 17, 18];
    const names = ['own:now-mark', 'own:ring', ...Array.from({ length: 12 }, (_, i) => `hour:${13 + i}`)];
    for (const ran of SHARES) {
      for (const [from, to] of [['desktop', 'ipad'], ['ipad', 'desktop']] as const) {
        // The move there ran from `from` to `to` and stood at `ran`; the move back runs from `to` to `from` and begins at 0.
        const back = clockShare(now(to, 0, turned(null, ran)), from);
        for (const name of names) {
          const before = blockClock(from, to, name, ran, ran, listed);
          const after = blockClock(to, from, name, back, 0, listed);
          // What was the part in view is the part left after the turn, and the other way round.
          expect(after.was ?? 1).toBeCloseTo(before.seen ?? 1, 12);
          expect(after.seen ?? 1).toBeCloseTo(before.was ?? 1, 12);
        }
      }
    }
  });

  it('the case drawn in the lab: Desktop to iPad turned back at 0.094, the list\'s first row goes on from what was seen of it and no seat of the ring is seen', () => {
    const ran = 0.094;
    const back = clockShare(now('ipad', 0, turned(null, ran)), 'desktop');
    // The first row is partly seen at the turn (the lab's record reads 0.46) and reads the same in the first frame back.
    expect(rowSeen(false, 0, ran)).toBeGreaterThan(0);
    expect(rowSeen(false, 0, ran)).toBeLessThan(1);
    expect(rowSeen(true, 0, back)).toBeCloseTo(rowSeen(false, 0, ran), 12);
    for (const seat of SEATS) expect(seatSeen(true, seat, back)).toBe(0);
    // Without the mend the move back began at share 0: the first seat whole and the row gone.
    expect(seatSeen(true, 0, 0)).toBe(1);
    expect(rowSeen(true, 0, 0)).toBe(0);
  });

  it('a second turn inside the same slide goes on from where the clocks stand, by main.tsx\'s rule', () => {
    for (const first of SHARES) {
      for (const second of SHARES) {
        // There (Desktop to iPad) to `first`, back to `second`, then there again from 0.
        const carriedBack = turned(null, first);
        const stoodAt = clockShare(now('ipad', second, carriedBack), 'desktop');
        const carriedAgain = turned(carriedBack, second);
        const again = clockShare(now('desktop', 0, carriedAgain), 'ipad');
        expect(again).toBeCloseTo(1 - stoodAt, 12);
        for (const row of ROWS) expect(rowSeen(false, row, again)).toBeCloseTo(rowSeen(true, row, stoodAt), 12);
        for (const seat of SEATS) expect(seatSeen(false, seat, again)).toBeCloseTo(seatSeen(true, seat, stoodAt), 12);
      }
    }
  });
});
