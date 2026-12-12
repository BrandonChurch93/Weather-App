// The large cloud's own far line (GLASS.cloudFar): the warm first line on the side of the outline turned from the sun
// keeps low on the rim, by the far flare; the rest of that outline stays the sky's.
// Held on the closed form (src/world/glass/lines.ts) and on the shader's and the pipeline's text.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';
import { sunFar } from '../src/world/glass/lines';

const V = [0, 0, -1] as const;
const deg = Math.PI / 180;
const sunAt = (bearingDeg: number, upDeg: number) => [Math.sin(bearingDeg * deg) * Math.cos(upDeg * deg), Math.sin(upDeg * deg), -Math.cos(bearingDeg * deg) * Math.cos(upDeg * deg)] as const;
const SUN = [1, 0.6, 0.35] as const;
const own = GLASS.cloudFar, EDGE = 0.02;
const rim = (aDeg: number) => [Math.cos(aDeg * deg), Math.sin(aDeg * deg), 0] as const; // the outline, by its angle from the right

describe('the large cloud\'s own far line', () => {
  const S = sunAt(-38, 7.5); // the low sun, left of the view

  it('is the shared line when no body names its own, and zero when the body of light gives none', () => {
    expect(sunFar(SUN, V, rim(-20), S, EDGE, { tight: GLASS.sunLine.farTight, lift: 0 })).toEqual(sunFar(SUN, V, rim(-20), S, EDGE));
    expect(sunFar([0, 0, 0], V, rim(-20), S, EDGE, own).map(Math.abs)).toEqual([0, 0, 0]);
  });

  it('keeps closer to its middle than the shared one, and its middle stands lower', () => {
    expect(own.tight).toBeGreaterThan(GLASS.sunLine.farTight); expect(own.lift).toBeLessThan(0);
    const up = sunFar(SUN, V, rim(50), S, EDGE, own)[0], shared = sunFar(SUN, V, rim(50), S, EDGE)[0];
    expect(up).toBeLessThan(0.25 * shared); // high on the far lobe: the sky's line, not the sun's
    expect(sunFar(SUN, V, rim(-40), S, EDGE, own)[0]).toBeGreaterThan(sunFar(SUN, V, rim(20), S, EDGE, own)[0]); // more below the middle than above
    let best = 0, bestAt = 0;
    for (let a = -90; a <= 90; a++) { const k = sunFar(SUN, V, rim(a), S, EDGE, own)[0]; if (k > best) { best = k; bestAt = a; } }
    expect(bestAt).toBeLessThan(-15); expect(bestAt).toBeGreaterThan(-45);
    expect(sunFar(SUN, V, rim(180 - bestAt), S, EDGE, own)[0]).toBe(0); // nothing on the sun's own side
  });

  it('is given to the large cloud\'s wall alone, and the shader reads no lift on any other body', () => {
    const src = glassFrag(1, true, 'shell', true, {});
    expect(src).toContain('uniform float uSunFarLift;');
    expect(src).toContain('* uSunFarLift - safeNormalize(L.sunDir - V * dot(L.sunDir, V))');
    const pipe = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipe.split('uSunFarLift').length - 1).toBe(1);
    expect(pipe.split('uSunFar:').length - 1).toBe(2); // the shared one, and the large cloud's own
    expect(pipe.indexOf('GLASS.cloudFar.tight')).toBeGreaterThan(pipe.indexOf('const cloudWallU = {'));
    expect(pipe.indexOf('GLASS.cloudFar.tight')).toBeLessThan(pipe.indexOf('uClearBlue: { value: 0 }'));
  });
});
