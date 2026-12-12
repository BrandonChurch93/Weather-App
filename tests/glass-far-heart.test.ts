// The far rim's heart (GLASS.farHeart): the sun's third flare on the large cloud, low on the rim turned from the sun.
// Held on the closed form (src/world/glass/lines.ts) and on the shader's and the pipeline's text.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';
import { farHeart } from '../src/world/glass/lines';

const V = [0, 0, -1] as const;
const deg = Math.PI / 180;
const sunAt = (bearingDeg: number, upDeg: number) => [Math.sin(bearingDeg * deg) * Math.cos(upDeg * deg), Math.sin(upDeg * deg), -Math.cos(bearingDeg * deg) * Math.cos(upDeg * deg)] as const;
const SUN = [1, 0.6, 0.35] as const;
const f = GLASS.farHeart, c = GLASS.sunCore;
const unit = (x: number, y: number) => { const l = Math.hypot(x, y); return [x / l, y / l, 0] as const; };

describe('the far rim\'s heart', () => {
  const S = sunAt(-38, 7.5); // the low sun, left of the view
  const sl = Math.hypot(S[0], S[1]), at = unit(-S[0] / sl, f.lift - S[1] / sl); // straight across from the sun, lowered

  it('is exactly zero when the body of light gives none, and when the sun stands behind the eye', () => {
    expect(farHeart([0, 0, 0], V, at, S, c.at).map(Math.abs)).toEqual([0, 0, 0]);
    expect(farHeart(SUN, V, at, [-S[0], S[1], -S[2]], c.at).map(Math.abs)).toEqual([0, 0, 0]);
  });

  it('stands on the side turned from the sun, below the lobe\'s middle, in its own hue', () => {
    const here = farHeart(SUN, V, at, S, c.at), t = S[2] * V[2];
    expect(at[0]).toBeGreaterThan(0); expect(at[1]).toBeLessThan(0);
    for (let k = 0; k < 3; k++) expect(here[k]).toBeCloseTo(f.gain * t * SUN[k] * f.hue[k], 9);
    expect(farHeart(SUN, V, unit(-at[0], at[1]), S, c.at)[0]).toBe(0); // nothing on the sun's own side
    expect(farHeart(SUN, V, unit(at[0], -at[1]), S, c.at)[0]).toBeLessThan(here[0] * 0.02); // next to nothing above the middle
    expect(f.hue[1]).toBeGreaterThan(c.hue[1]); expect(f.hue[2]).toBeGreaterThan(c.hue[2]); // paler than the near flares
  });

  it('is drawn by the shader on the free outline, and its numbers are given to the large cloud\'s wall alone', () => {
    const src = glassFrag(1, true, 'shell', true, {});
    expect(src).toContain('uniform vec4 uFarHeart;');
    expect(src).toContain('farGlow = farHeart(V, Ns, L.sunDir, place) * (1.0 - seamAt);');
    expect(src).toContain('lines += sunNow * farGlow * vec3(');
    const pipe = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipe.split('uFarHeart').length - 1).toBe(1);
    expect(pipe.indexOf('uFarHeart')).toBeGreaterThan(pipe.indexOf('const cloudWallU = {'));
    expect(pipe.indexOf('uFarHeart')).toBeLessThan(pipe.indexOf('uClearBlue: { value: 0 }'));
  });
});
