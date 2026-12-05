// cloud-travel (ruling D146, item 5): the travel of the vapour ALONE, with no glass in front of it. The model's march
// draws the body's light straight on at two instants half a second apart; patches of the first are found again in the
// second, and how far they went, over the half second, is the travel the eye would see were the glass not there.
import { describe, expect, it } from 'vitest';
import { VAPOUR } from '../src/world/vapour/settings';
import { box, lightOfTheMoment, model } from './cloud-shared';

/** The travel seen in the vapour alone: millimetres a second, the median over the patches found again, and how many. */
export function travelAlone(atLoop = 0.185, gapS = 0.5): { median: number; low: number; high: number; found: number; of: number; mmPerCell: number } {
  const m = model(), L = lightOfTheMoment();
  const mm = 2.5, nx = 128, ny = 80, steps = 24, P = 16, S = 7;
  const x0 = m.middle[0] - 0.85 * m.half[0], y0 = m.middle[1] - 0.75 * m.half[1];
  const draw = (loop: number): Float64Array => {
    const g = new Float64Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = m.march([x0 + (i + 0.5) * mm * 1e-3, y0 + (j + 0.5) * mm * 1e-3, box.z1], [0, 0, -1], steps, 0.5, loop, L);
      g[i + nx * j] = (c[0] + c[1] + c[2]) / 3;
    }
    return g;
  };
  const a = draw(atLoop), b = draw(atLoop + gapS / VAPOUR.loopSeconds);
  const mean = a.reduce((s, v) => s + v, 0) / a.length;
  const patch = (g: Float64Array, x: number, y: number): { v: Float64Array; e: number; mean: number } => {
    const v = new Float64Array(P * P); let s = 0;
    for (let j = 0; j < P; j++) for (let i = 0; i < P; i++) { v[i + P * j] = g[x + i + nx * (y + j)]; s += v[i + P * j]; }
    s /= P * P; let e = 0;
    for (let k = 0; k < v.length; k++) { v[k] -= s; e += v[k] * v[k]; }
    return { v, e, mean: s };
  };
  const went: number[] = []; let of = 0;
  for (let y = S; y + P + S <= ny; y += P / 2) for (let x = S; x + P + S <= nx; x += P / 2) {
    const pa = patch(a, x, y);
    if (pa.mean < 0.4 * mean || Math.sqrt(pa.e / (P * P)) < 0.04 * mean) continue; // empty, or too flat to follow
    of++;
    let best = -2, bx = 0, by = 0; const n = 2 * S + 1, cc = new Float64Array(n * n);
    for (let dy = -S; dy <= S; dy++) for (let dx = -S; dx <= S; dx++) {
      const pb = patch(b, x + dx, y + dy); let c = 0;
      for (let k = 0; k < pa.v.length; k++) c += pa.v[k] * pb.v[k];
      c /= Math.sqrt(pa.e * pb.e + 1e-30); cc[dx + S + n * (dy + S)] = c;
      if (c > best) { best = c; bx = dx; by = dy; }
    }
    if (best <= 0.6 || Math.abs(bx) === S || Math.abs(by) === S) continue;
    // between the cells: the top of the curve through the best cell and its two neighbours, each way
    const at = (dx: number, dy: number) => cc[bx + dx + S + n * (by + dy + S)];
    const top = (lo: number, mid: number, hi: number) => { const d = lo - 2 * mid + hi; return d < 0 ? Math.min(Math.max((0.5 * (lo - hi)) / d, -0.5), 0.5) : 0; };
    went.push((Math.hypot(bx + top(at(-1, 0), best, at(1, 0)), by + top(at(0, -1), best, at(0, 1))) * mm) / gapS);
  }
  went.sort((p, q) => p - q);
  const at = (f: number) => went[Math.min(went.length - 1, Math.floor(f * went.length))] ?? 0;
  return { median: at(0.5), low: at(0.25), high: at(0.75), found: went.length, of, mmPerCell: mm };
}

describe('cloud-travel', () => {
  it('the vapour alone, no glass: the body\'s light is seen to travel, between 5 and 25 mm a second by the patches found again half a second on', () => {
    const t = travelAlone();
    console.log(`cloud-travel: the vapour alone travels ${t.median.toFixed(1)} mm/s (quartiles ${t.low.toFixed(1)} to ${t.high.toFixed(1)}), ${t.found} of ${t.of} patches found again, one cell ${t.mmPerCell} mm`);
    expect(t.found).toBeGreaterThan(20);
    expect(t.median).toBeGreaterThanOrEqual(5);
    expect(t.median).toBeLessThanOrEqual(25);
  });
});
