// `sky-steady` (kit/03-METHOD.md, part 4), the parts that can be asked without a draw: the 8 strips of the live
// panorama tile it with no gap and no overlap, and over the 8 frames a strip-made panorama takes, the air's own
// light moves by less than 1% of its brightness. The drawn form (the panorama made in strips against the whole one,
// read back) is the todo at the foot; the cloud's billow and the glow's breath are in the shader and are not asked here.
import { describe, expect, it } from 'vitest';
import { PANORAMA } from '../src/world/sky/constants';
import { panoramaStrip } from '../src/world/sky/panorama';
import { fills, skyAir, sunAfterAir } from '../src/world/sky/air';

const RAD = Math.PI / 180;
const HEIGHT_M = 1609;

describe('sky-steady', () => {
  it('the strips tile the panorama exactly', () => {
    let next = 0;
    for (let i = 0; i < PANORAMA.strips; i++) {
      const [x, y, w, h] = panoramaStrip(i);
      expect(x).toBe(next); expect(y).toBe(0); expect(h).toBe(PANORAMA.height); expect(w).toBeGreaterThan(0);
      next = x + w;
    }
    expect(next).toBe(PANORAMA.width);
  });

  it('over 8 frames at 60 a second the air changes by less than 1%, at the low sun and at sunset', () => {
    // The sun's height changes fastest near the horizon: at most 15 degrees an hour, so 8 frames are under 0.0006 degrees.
    const stepDeg = (15 / 3600) * (8 / 60);
    for (const altDeg of [7.5, 0, -6]) {
      const a = altDeg * RAD, b = (altDeg - stepDeg) * RAD;
      const sunA: [number, number, number] = [0, Math.sin(a), -Math.cos(a)], sunB: [number, number, number] = [0, Math.sin(b), -Math.cos(b)];
      const pairs: Array<[readonly number[], readonly number[]]> = [
        [sunAfterAir(altDeg, HEIGHT_M), sunAfterAir(altDeg - stepDeg, HEIGHT_M)],
        [fills(altDeg, HEIGHT_M).zenith, fills(altDeg - stepDeg, HEIGHT_M).zenith],
        [fills(altDeg, HEIGHT_M).horizon, fills(altDeg - stepDeg, HEIGHT_M).horizon],
        [skyAir([0, 1, 0], sunA, HEIGHT_M), skyAir([0, 1, 0], sunB, HEIGHT_M)],
        [skyAir([0.5, 0.05, -0.86], sunA, HEIGHT_M), skyAir([0.5, 0.05, -0.86], sunB, HEIGHT_M)],
      ];
      for (const [before, after] of pairs) for (let i = 0; i < 3; i++) expect(Math.abs(after[i] - before[i])).toBeLessThanOrEqual(0.01 * Math.max(before[i], 1e-9));
    }
  });

  it.todo('the drawn form: the live panorama made in 8 strips over 8 frames differs from the whole one by less than 1% of full brightness; needs both read back from a draw');
});
