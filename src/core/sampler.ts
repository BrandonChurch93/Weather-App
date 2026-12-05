// The sampler (kit/05-ARCHITECTURE.md, Determinism): where each of a frame's
// samples sits in the pixel, on the lens and in the shutter. A pure function
// of the sample's number, the count and a seed. With one sample (the starting
// number, `tiers.final.samples`) the sample is the pixel's centre, the lens's
// centre and the middle of the shutter, so nothing is jittered.

import { hashToUnit } from './random';

export interface Sample {
  /** Offset in the pixel, each in [-0.5, 0.5). */
  pixelX: number;
  pixelY: number;
  /** Point on the unit disc of the lens. */
  lensX: number;
  lensY: number;
  /** Share of the shutter, in [0, 1). */
  shutter: number;
  /** Weight in the average. The weights of a frame sum to 1. */
  weight: number;
}

/** The radical inverse of `index` in `base` (Halton). */
export function radicalInverse(index: number, base: number): number {
  let result = 0;
  let share = 1 / base;
  let n = index;
  while (n > 0) {
    result += (n % base) * share;
    n = Math.floor(n / base);
    share /= base;
  }
  return result;
}

const frac = (x: number): number => x - Math.floor(x);

/** Sample `index` of `count`. The same frame gets the same samples every time. */
export function sample(index: number, count: number, seed = 0): Sample {
  if (!Number.isInteger(count) || count < 1) throw new Error('The sample count must be a whole number, 1 or more.');
  if (!Number.isInteger(index) || index < 0 || index >= count) throw new Error('The sample index is outside the count.');
  if (count === 1) return { pixelX: 0, pixelY: 0, lensX: 0, lensY: 0, shutter: 0.5, weight: 1 };
  // One fixed shift per seed (Cranley-Patterson), so the pattern is the same on every frame.
  const shift = (channel: number) => hashToUnit(seed, channel, 0x5a17);
  const n = index + 1;
  const u = frac(radicalInverse(n, 2) + shift(0));
  const v = frac(radicalInverse(n, 3) + shift(1));
  const radius = Math.sqrt(frac(radicalInverse(n, 5) + shift(2)));
  const angle = 2 * Math.PI * frac(radicalInverse(n, 7) + shift(3));
  return {
    pixelX: u - 0.5,
    pixelY: v - 0.5,
    lensX: radius * Math.cos(angle),
    lensY: radius * Math.sin(angle),
    shutter: (index + frac(radicalInverse(n, 11) + shift(4))) / count,
    weight: 1 / count,
  };
}

export function samples(count: number, seed = 0): Sample[] {
  return Array.from({ length: count }, (_, index) => sample(index, count, seed));
}
