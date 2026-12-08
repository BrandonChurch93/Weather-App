// THE CRESTS' OWN LINES (the land's relief, kit/03-METHOD.md part 13): a ridge's line is found by the ground's bend, a short
// or faint piece can be left out, and a low ridge is found as a high one where it is judged against the ground near it.
import { describe, expect, it } from 'vitest';
import { crestLines, withoutShort } from '../src/world/land/crests';

const W = 96, H = 64;
/** A picture of ridges that run the picture's whole height: each a bell across, `high` metres at its line on column `x`. */
function ridges(list: readonly { x: number; high: number; wide: number }[]): Float32Array {
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let most = 0;
    for (const r of list) most = Math.max(most, r.high * Math.exp(-((x - r.x) * (x - r.x)) / (2 * r.wide * r.wide)));
    out[y * W + x] = most;
  }
  return out;
}
const columnsOf = (lines: Float32Array, row: number): number[] => { const found: number[] = []; for (let x = 0; x < W; x++) if (lines[row * W + x]! > 0) found.push(x); return found; };

describe('the land: the crests\' own lines', () => {
  const ground = ridges([{ x: 20, high: 400, wide: 3 }, { x: 78, high: 40, wide: 3 }]);

  it('a ridge\'s line is a texel wide on the ridge\'s own column, and flat ground holds none', () => {
    const lines = crestLines(ground, W, H, 0.8, 14);
    for (let y = 1; y < H - 1; y++) expect(columnsOf(lines, y), `row ${y}`).toEqual([20, 78]);
    // The high ridge bends 400 / 9 metres a texel a texel, more than the whole: full strength on its line. The low one 40 / 9.
    expect(lines[32 * W + 20]).toBe(1);
    expect(lines[32 * W + 78]).toBeGreaterThan(0);
    expect(lines[32 * W + 78]).toBeLessThan(0.6);
  });

  it('a piece shorter than the named length goes whole, a long one stays whole, and texels that touch by a corner are one piece', () => {
    const lines = new Float32Array(W * H);
    for (let y = 10; y < 50; y++) lines[y * W + 10] = 0.5;            // 40 texels, straight
    for (let y = 10; y < 20; y++) lines[y * W + 30] = 1;              // 10 texels
    for (let k = 0; k < 30; k++) lines[(10 + k) * W + 50 + k] = 0.5;  // 30 texels, corner to corner
    const kept = withoutShort(lines, W, H, 28);
    for (let y = 10; y < 50; y++) expect(kept[y * W + 10]).toBe(0.5);
    for (let y = 10; y < 20; y++) expect(kept[y * W + 30]).toBe(0);
    for (let k = 0; k < 30; k++) expect(kept[(10 + k) * W + 50 + k]).toBe(0.5);
    // Nowhere as strong as the named strength: the piece goes whole; a strong texel anywhere keeps it whole.
    expect(withoutShort(lines, W, H, 28, 0.6).some((value) => value > 0)).toBe(false);
    lines[30 * W + 10] = 0.7;
    const strong = withoutShort(lines, W, H, 28, 0.6);
    expect(strong[12 * W + 10]).toBe(0.5);
    expect(strong[20 * W + 60]).toBe(0);
  });

  it('a low ridge is left out as nowhere strong by one measure for the whole country; judged against the ground near it, it stands at full strength', () => {
    const lines = crestLines(ground, W, H, 0.8, 14);
    expect(columnsOf(withoutShort(lines, W, H, 28, 0.6), 32)).toEqual([20]);
    // The share that holds near the low ridge: a tenth, as its ground is a tenth as high.
    const share = new Float32Array(W * H).map((_, i) => (i % W > 64 ? 0.1 : 1));
    const judged = withoutShort(crestLines(ground, W, H, 0.8, 14, share), W, H, 28, 0.6);
    expect(columnsOf(judged, 32)).toEqual([20, 78]);
    expect(judged[32 * W + 78]).toBe(1);
    // The same picture gives the same lines.
    expect(Array.from(crestLines(ground, W, H, 0.8, 14, share))).toEqual(Array.from(crestLines(ground, W, H, 0.8, 14, share)));
  });
});
