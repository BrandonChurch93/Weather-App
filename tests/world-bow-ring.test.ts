import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { arriveShare, barsOfBeats, leaveShare, moveState, sizeMove, travelPlace } from '../src/motion';
import { BOW_FRAG } from '../src/world/light/bow';

// The bow through a move between two sizes (MOTION 9.3: "the bow of `rainbow` eases to its size without the ring").
// The pipeline keeps the bow's form with the ring while the ring's bodies stand in the frame, and eases it over the
// half of the move the ring is not in, read as `2 * reflow.share`. That stands on three things of the move, held
// here (the lead's ruling of Dec 10, 2026, 3:43 AM MT): at half a size move what leaves has left (leaveShare 1),
// nothing of the new has begun (arriveShare 0), and the place is 0.5. If any of the three moves, the bow's ease no
// longer meets the ring's and this goes red.
const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
/** The bar a move starts on: off a bar line. */
const START_BARS = 3.37;
const HALF = 0.5;

describe('the bow through a move between two sizes', () => {
  it('at half a size move the ring has left, nothing has begun to arrive, and the place is 0.5', () => {
    const move = sizeMove();
    const half = moveState(move, START_BARS, START_BARS + HALF * barsOfBeats(move.lengthBeats), { film: true });
    expect(half.share).toBeCloseTo(HALF, 9);
    expect(leaveShare(half)).toBeCloseTo(1, 9);
    expect(arriveShare(half)).toBeCloseTo(0, 9);
    expect(half.place).toBeCloseTo(HALF, 9);
    expect(travelPlace(half)).toBeCloseTo(HALF, 9);
  });

  it('the pipeline eases the bow over the half the ring is not in, and holds it while the ring stands', () => {
    expect(pipeline).toContain('eased(2 * reflow.share - 1)');
    expect(pipeline).toContain('eased(2 * reflow.share)');
    expect(pipeline).toContain("frame.objects.some((object) => object.part === 'hour-ring' && (object.arrival?.share ?? 1) > 0)");
  });

  it("the fade's end in the bow's text is the quarter turn as the frame's own number", () => {
    expect(BOW_FRAG).toContain('min(uBowArc.y, 1.5707964)');
    expect(Math.fround(1.5707964)).toBe(Math.fround(Math.PI / 2));
  });
});
