// The ring of light of Cold (src/world/light/halo.ts): a built part of the pipeline, light only, in the pass `behind`.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COLD_HALO, HALO_FRAG, HALO_VERT, haloNight } from '../src/world/light/halo';
import { exposureOf } from '../src/world/sky/air';
import { BUILT_PARTS } from '../src/world/pipeline';
import { ROOT } from './helpers';

describe('the ring of light of Cold', () => {
  it('is a built part drawn in the pass behind, and the register says so', () => {
    expect(BUILT_PARTS['cold-halo']).toEqual(['behind']);
    const register = JSON.parse(readFileSync(join(ROOT, 'parts/PARTS.json'), 'utf8')) as { parts: { name: string; state: string; file?: string }[] };
    const row = register.parts.find((part) => part.name === 'cold-halo')!;
    expect(row.state).toBe('built');
    expect(row.file).toBe('src/world/light/halo.ts');
  });

  it('the dust is held on the light three times as often as off it, or more (MOTION 3.18, Checks)', () => {
    expect(COLD_HALO.on / COLD_HALO.off).toBeGreaterThanOrEqual(3);
    expect(COLD_HALO.shimmer).toBe(0.06);
    expect(COLD_HALO.reducedDust).toBe(0.25);
  });

  it('the ring stands inside its box and the quad holds it whole', () => {
    expect(COLD_HALO.radiusShare).toBeLessThanOrEqual(0.5);
    expect(COLD_HALO.reach).toBeGreaterThan(1 + COLD_HALO.streak);
  });

  it('adds light only, closes its loop, and reads no clock and no random number', () => {
    expect(HALO_FRAG).toMatch(/gl_FragColor = vec4\(col, 0\.0\);/);
    // Every cycle is a whole number a loop: the shimmer 3, a crystal 2 to 5.
    expect(HALO_FRAG).toMatch(/sin\(6\.2831853 \* \(3\.0 \* uLoop/);
    expect(HALO_FRAG).toMatch(/uLoop \* \(2\.0 \+ floor\(h2 \* 4\.0\)\)/);
    const source = readFileSync(join(ROOT, 'src/world/light/halo.ts'), 'utf8');
    for (const word of ['Math.random', 'Date.now', 'performance.now']) expect(source.includes(word), word).toBe(false);
    expect(HALO_VERT).toMatch(/uHaloReach/);
  });

  it('keeps its written light by day, to the bit, and after dark is dimmer on the screen than at its fit', () => {
    for (const deg of [7.5, 12, 20, 45, 70, 90]) expect(haloNight(deg)).toBe(1);
    expect(haloNight(undefined)).toBe(1);
    expect(haloNight(Number.NaN)).toBe(1);
    let last = 1;
    for (const deg of [5, 0, -1, -3, -6, -12, -18, -40]) {
      const share = haloNight(deg);
      expect(share).toBeLessThan(1);
      expect(share).toBeLessThanOrEqual(last);
      // On the screen: the light times the exposure now, against the same at the fit's height.
      expect(share * exposureOf(deg)).toBeLessThan(exposureOf(COLD_HALO.fitSunDeg));
      last = share;
    }
    expect(COLD_HALO.nightFall).toBeGreaterThan(1);
    const pipeline = readFileSync(join(ROOT, 'src/world/pipeline.ts'), 'utf8');
    expect(pipeline).toContain('(arrival ? arrival.opacity : 1) * night');
  });
});
