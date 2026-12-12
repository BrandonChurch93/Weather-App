// The ring of light of Cold (src/world/light/halo.ts): a built part of the pipeline, light only, in the pass `behind`.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COLD_HALO, HALO_FRAG, HALO_VERT, haloShare } from '../src/world/light/halo';
import { sunPosition } from '../src/data/astro';
import { exposureOf } from '../src/world/sky';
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

  it('reads on the screen as at its own hour: its light goes by the exposure of the hour', () => {
    // The fit's sun height is the sun of Cold's own hour in Denver (config/showcase.json, kinds.cold.testTime).
    const config = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as { kinds: { cold: { testTime: string } } };
    const sun = sunPosition(Date.parse(config.kinds.cold.testTime), { latDeg: 39.7392, lonDeg: -104.9903 });
    expect(Math.abs(sun.altitudeDeg - COLD_HALO.fitSunDeg)).toBeLessThan(1);
    const fit = exposureOf(COLD_HALO.fitSunDeg);
    expect(haloShare(fit, fit)).toBe(1);
    // The light times the exposure is the same at night as at the fit: no white band at night.
    for (const deg of [-30, -18, -6, 0]) expect(haloShare(fit, exposureOf(deg)) * exposureOf(deg)).toBeCloseTo(fit, 9);
    expect(haloShare(fit, exposureOf(-18))).toBeLessThan(0.1);
    // Never more than `most` of the fitted light, whatever the exposure.
    expect(haloShare(fit, 1e-12)).toBe(COLD_HALO.most);
    const pipeline = readFileSync(join(ROOT, 'src/world/pipeline.ts'), 'utf8');
    expect(pipeline).toMatch(/haloShare\(exposureOf\(COLD_HALO\.fitSunDeg\), postMat\.uniforms\.uExposure\.value\)/);
  });
});
