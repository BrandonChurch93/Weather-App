// The sampler repeats (kit/05-ARCHITECTURE.md, Determinism).
import { describe, expect, it } from 'vitest';
import { radicalInverse, sample, samples } from '../src/core/sampler';
import { readJson } from './helpers';

const config = readJson<{ seed: number; tiers: { final: { samples: number } } }>('config/showcase.json');

describe('sampler', () => {
  it('the same sample twice is the same', () => {
    expect(samples(16, config.seed)).toEqual(samples(16, config.seed));
    expect(sample(5, 16, config.seed)).toEqual(sample(5, 16, config.seed));
  });
  it('one sample is the centre of the pixel, the lens and the shutter', () => {
    expect(sample(0, 1, config.seed)).toEqual({ pixelX: 0, pixelY: 0, lensX: 0, lensY: 0, shutter: 0.5, weight: 1 });
  });
  it('the config count gives that many samples whose weights sum to 1', () => {
    const list = samples(config.tiers.final.samples, config.seed);
    expect(list.length).toBe(config.tiers.final.samples);
    expect(list.reduce((sum, s) => sum + s.weight, 0)).toBeCloseTo(1, 12);
  });
  it('every sample is inside the pixel, the lens and the shutter, one to each slice of the shutter', () => {
    const list = samples(64, config.seed);
    list.forEach((s, i) => {
      expect(Math.abs(s.pixelX) <= 0.5 && Math.abs(s.pixelY) <= 0.5).toBe(true);
      expect(Math.hypot(s.lensX, s.lensY) <= 1).toBe(true);
      expect(s.shutter >= i / 64 && s.shutter < (i + 1) / 64).toBe(true);
    });
    expect(list.reduce((sum, s) => sum + s.weight, 0)).toBeCloseTo(1, 12);
  });
  it('a different seed moves the pattern', () => {
    expect(samples(8, 1)).not.toEqual(samples(8, 2));
  });
  it('the radical inverse', () => {
    expect(radicalInverse(1, 2)).toBe(0.5);
    expect(radicalInverse(2, 2)).toBe(0.25);
    expect(radicalInverse(3, 2)).toBe(0.75);
  });
  it('a count or an index outside the range throws', () => {
    expect(() => sample(0, 0)).toThrow();
    expect(() => sample(4, 4)).toThrow();
  });
});
