// The glass's bright lines (lead's ruling D63): each comes from the one body of light(), is zero when that light is
// zero, and stands on the body's side toward the sun. Held on the closed forms (src/world/glass/lines.ts) and on the
// shader's text; the same held on a drawn frame is listed as still to do.
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';
import { lineLobe, lineShare, pathAt, pathAtEdge, pathAtHollow, sunGlint, sunLine } from '../src/world/glass/lines';

const R = 0.118, Ri = R - GLASS.wallM;
const V = [0, 0, -1] as const; // the view ray, into the picture
const LEFT = [-1, 0, 0] as const, RIGHT = [1, 0, 0] as const; // the face's direction at the left and right outline
const deg = Math.PI / 180;
const sunAt = (bearingDeg: number, upDeg: number) => [Math.sin(bearingDeg * deg) * Math.cos(upDeg * deg), Math.sin(upDeg * deg), -Math.cos(bearingDeg * deg) * Math.cos(upDeg * deg)] as const;
const SUN = [1, 0.6, 0.35] as const;

describe('the glass\'s bright lines', () => {
  it('give exactly zero when the body of light gives none', () => {
    const S = sunAt(-38, 7.5), t = pathAtEdge(R, Ri);
    expect(sunLine([0, 0, 0], V, LEFT, S, t, R, Ri, false).map(Math.abs)).toEqual([0, 0, 0]);
    expect(sunGlint([0, 0, 0], S, S).map(Math.abs)).toEqual([0, 0, 0]);
  });

  it('stand on the side toward the sun, and change sides when the sun does', () => {
    const t = pathAtEdge(R, Ri);
    const sunLeft = sunAt(-38, 7.5), sunRight = sunAt(38, 7.5);
    const ll = sunLine(SUN, V, LEFT, sunLeft, t, R, Ri, false)[0], lr = sunLine(SUN, V, RIGHT, sunLeft, t, R, Ri, false)[0];
    const rl = sunLine(SUN, V, LEFT, sunRight, t, R, Ri, false)[0], rr = sunLine(SUN, V, RIGHT, sunRight, t, R, Ri, false)[0];
    expect(ll).toBeGreaterThan(10 * lr);
    expect(rr).toBeGreaterThan(10 * rl);
    expect(ll).toBeCloseTo(rr, 9);
    expect(lineLobe(V, LEFT, sunLeft)).toBeGreaterThan(lineLobe(V, [0, 1, 0], sunLeft));
  });

  it('put the first line at the outline and the second one wall inside it, dark between', () => {
    const tEdge = pathAtEdge(R, Ri), tHollow = pathAtHollow(R, Ri);
    expect(tEdge).toBeGreaterThan(tHollow);
    expect(pathAt(R, R, Ri)).toBeCloseTo(tEdge, 9);
    expect(pathAt(Ri, R, Ri)).toBeCloseTo(tHollow, 9);
    expect(lineShare(tEdge, R, Ri, false)).toBeCloseTo(1, 6);
    expect(lineShare(tHollow, R, Ri, true)).toBeCloseTo(GLASS.sunLineSecond.gain, 9);
    const mid = pathAt((R + Ri) / 2, R, Ri);
    expect(lineShare(mid, R, Ri, false)).toBeLessThan(0.05);
    expect(lineShare(pathAt(Ri * 0.9, R, Ri), R, Ri, true)).toBeLessThan(0.01);
  });

  it('are the sun\'s image where the face turns it to the eye, and nothing away from it', () => {
    const S = sunAt(-38, 7.5);
    expect(sunGlint(SUN, S, S)[0]).toBeCloseTo(SUN[0] * GLASS.sunGlint.gain, 9);
    expect(sunGlint(SUN, sunAt(-18, 7.5), S)[0]).toBeLessThan(1e-6);
  });

  it('are drawn by the shader only as shares of the body of light()', () => {
    const src = glassFrag(0, true);
    expect(src).toContain('vec3 bodyLight(Light L){ return L.sun; }');
    expect(src).toContain('Light L = light(vWp, N); vec3 sunNow = bodyLight(L);');
    expect(src).toContain('vec3 lines = sunNow * (uSunLine.x * lineLobe(V, N, L.sunDir) * lineShare);');
    expect(src).toContain('env(rd) * uSheen + sunNow * glintLobe(rd, L.sunDir)');
    expect(src).not.toMatch(/sunGlow|sunDisc|uRimGuide/);
  });

  it.todo('the same on a drawn frame: light at zero, the sun on the other side (heavy, for --full)');
});
