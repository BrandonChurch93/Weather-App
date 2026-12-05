// cloud-flow (ruling D207, piece 15; MOTION 2.4: "a stream that rolls slowly, rising in the middle and sinking along
// the walls, at 10 to 20 mm/s"). The rolls stand still through the loop, so the flow at a place IS its mean over the
// loop. No graphics card here: the model's own flow in plain numbers.
import { describe, expect, it } from 'vitest';
import { VAPOUR } from '../src/world/vapour/settings';
import { model } from './cloud-shared';

describe('cloud-flow', () => {
  it('the flow rises at five heights on the middle line of each lobe that has a pair, and sinks at both outer walls and where two lobes meet', () => {
    const m = model(); const up = (x: number, y: number) => m.vel([x, y, 0])[1] * 1000;
    const out: string[] = [];
    for (const [x, y] of VAPOUR.flowLines) {
      const v = [-2, -1, 0, 1, 2].map((k) => up(x, y + k * VAPOUR.flowHeights));
      out.push(`lobe at x ${x.toFixed(2)}: ${v.map((n) => n.toFixed(1)).join(' ')}`);
      for (const n of v) expect(n).toBeGreaterThan(0.5);
    }
    const xs = VAPOUR.flowLobes.map((l) => l[0]).sort((a, b) => a - b), ys = VAPOUR.flowLobes.map((l) => l[1]);
    const yMid = ys.reduce((a, b) => a + b, 0) / ys.length;
    const walls = [-VAPOUR.flowWallX, VAPOUR.flowWallX].map((x) => [-1, 0, 1].map((k) => up(x, yMid + k * VAPOUR.flowHeights)));
    for (const w of walls) for (const n of w) expect(n).toBeLessThan(-0.5);
    // two lobes side by side meet between their pairs; lobes one above another share a middle line and do not
    const gap = Math.max(...VAPOUR.flowLobes.map((l) => l[2]));
    const meets = xs.slice(1).filter((x, i) => x - xs[i] > 2 * gap).map((x, i) => up((x + xs[i]) / 2, yMid));
    for (const n of meets) expect(n).toBeLessThan(-0.5);
    console.log(`cloud-flow, the model, upright speed in mm/s (+ up), five heights ${VAPOUR.flowHeights} of the box's half height apart: ${out.join('; ')}; the outer walls (x -${VAPOUR.flowWallX} and ${VAPOUR.flowWallX}, three heights): ${walls.map((w) => w.map((n) => n.toFixed(1)).join(' ')).join(' | ')}; where two lobes meet: ${meets.map((n) => n.toFixed(1)).join(' ')}`);
  });
});
