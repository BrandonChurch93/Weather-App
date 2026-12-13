// Row 374 (the lead's D1013 and D1042, Dec 13, 2026): in a move from Now to This Week the large sculpture leaves the
// frame's list on the one frame its way is done, and the mirror read's far depth fell from the sculpture's to the plates'
// in that frame, so the sea stepped between frames 119 and 120. The depths now stand between the read with the
// sculpture and the read without it by how much of it is left. Here: the function itself, and the pipeline's own line.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { leavingDepths } from '../src/world/pipeline';
import { standDepths } from '../src/world/water/stand';

const at = (x: number, z: number) => ({ position: [x, 0, z] as const });
const plates = [-3, -2, -1].map((z) => ({ part: 'platforms', at: at(0, z) }));
const glass = { part: 'glass', at: at(0, -9) };
const eye = [0, 4] as const, axis = [0, -1] as const;
const whole = standDepths([...plates, glass], eye, axis), bare = standDepths(plates, eye, axis);

describe('the mirror read while the sculpture leaves', () => {
  it('the two reads differ, or there is nothing to glide between', () => {
    expect(whole.farM).toBe(13);
    expect(bare.farM).toBe(7);
    expect(whole.nearM).toBe(5);
    expect(bare.nearM).toBe(5);
  });

  it('with no leaving sculpture the read is the frame\'s own, the same object', () => {
    expect(leavingDepths(whole, null, 0.3)).toBe(whole);
  });

  it('whole at the move\'s first frame and bare on the frame the sculpture is gone, to the bit', () => {
    expect(leavingDepths(whole, bare, 1)).toBe(whole);
    expect(leavingDepths(whole, bare, 0)).toBe(bare);
    expect(leavingDepths(whole, bare, -0.2)).toBe(bare);
    expect(leavingDepths(whole, bare, 1.2)).toBe(whole);
  });

  it('between the two by the share left: no frame of 120 moves the far depth by more than its even part', () => {
    let last = leavingDepths(whole, bare, 1).farM, most = 0;
    for (let f = 1; f <= 120; f++) {
      const now = leavingDepths(whole, bare, 1 - f / 120).farM;
      expect(now).toBeLessThanOrEqual(last);
      most = Math.max(most, last - now);
      last = now;
    }
    expect(last).toBe(bare.farM);
    expect(most).toBeCloseTo((whole.farM - bare.farM) / 120, 9);
    expect(leavingDepths(whole, bare, 0.5).farM).toBeCloseTo(10, 9);
    expect(leavingDepths(whole, bare, 0.5).nearM).toBe(5);
  });

  it('the pipeline reads it by the sculpture\'s own arrival and leaves the opening as it was', () => {
    const source = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(source).toContain("going.arrival.way === 'unform' ? 1 - going.arrival.share : going.arrival.share");
    expect(source).toContain('const going = frame.opening == null ?');
    expect(source.match(/bgMat\.uniforms\.uStand\.value\.set\(stood\.nearM, stood\.farM,/g)?.length).toBe(1);
  });
});
