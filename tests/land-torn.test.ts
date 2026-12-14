// The torn order of a field's grains (kit/FAULTS.md row 569; LAB): which grains are drawn where only a share is, and its
// heart: the share drawn is thickest at the field's middle, so the heart is made of the field's own grains.
import { describe, expect, it } from 'vitest';
import { tornOrder } from '../src/world/land/towns';
import { MAP_CLOUDS } from '../src/world/land/settings';

/** A field of grains on an even grid about (3, -2), 2 m by 1 m: five numbers a grain, as the drawer has them (east, up, south, and two of its own). */
const grid = (n: number): Float32Array => {
  const specks = new Float32Array(n * n * 5);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) specks.set([3 + 2 * (i / (n - 1) - 0.5), 0, -2 + (j / (n - 1) - 0.5), 0, 0], (j * n + i) * 5);
  return specks;
};
/** How far out a grain lies, 0 at the field's middle and 1 at its rim along an axis. */
const outOf = (specks: Float32Array, i: number): number => Math.hypot((specks[i * 5]! - 3) / 1, (specks[i * 5 + 2]! + 2) / 0.5);

describe("the torn order of a field's grains", () => {
  const N = 41, specks = grid(N), count = N * N;
  it('is one order of every grain, the same each time', () => {
    const order = tornOrder(specks, count, 3, 0.35);
    expect(new Set(order).size).toBe(count);
    expect(Array.from(tornOrder(specks, count, 3, 0.35))).toEqual(Array.from(order));
  });
  it('with no heart is the order as it was', () => {
    expect(Array.from(tornOrder(specks, count, 3, 0))).toEqual(Array.from(tornOrder(specks, count, 3)));
  });
  it('with a heart draws the middle first: the share drawn lies nearer the middle than without, and the middle is filled', () => {
    const rule = MAP_CLOUDS.cloud.glow.small;
    if (!rule) throw new Error('the small rule is gone');
    const share = Math.ceil(count * (rule.number ?? 1)), heart = rule.heart ?? 0;
    expect(heart).toBeGreaterThan(0);
    const mean = (order: Uint32Array): number => { let sum = 0; for (let j = 0; j < share; j++) sum += outOf(specks, order[j]!); return sum / share; };
    const plain = tornOrder(specks, count, 3, 0), hearted = tornOrder(specks, count, 3, heart);
    expect(mean(hearted)).toBeLessThan(mean(plain) * 0.85);
    // The grains within a fifth of the way out: more of them drawn with the heart than without, and over half of them.
    const inner = (order: Uint32Array): number => { let n = 0; for (let j = 0; j < share; j++) if (outOf(specks, order[j]!) < 0.2) n++; return n; };
    let all = 0; for (let i = 0; i < count; i++) if (outOf(specks, i) < 0.2) all++;
    expect(inner(hearted)).toBeGreaterThan(inner(plain));
    expect(inner(hearted) / all).toBeGreaterThan(0.5);
    // Still torn: the share drawn is not a plain disc (some grain past half way out is drawn while one nearer in is not).
    const drawn = new Set(Array.from(hearted.slice(0, share)));
    let far = false, near = false;
    for (let i = 0; i < count; i++) { const out = outOf(specks, i); if (out > 0.5 && drawn.has(i)) far = true; if (out < 0.5 && !drawn.has(i)) near = true; }
    expect(far && near).toBe(true);
  });
});
