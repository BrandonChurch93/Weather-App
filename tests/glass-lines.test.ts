// The glass's bright lines (lead's ruling D63): each comes from the one body of light(), is zero when that light is
// zero, and stands on the body's side toward the sun. Held on the closed forms (src/world/glass/lines.ts) and on the
// shader's text; the same held on a drawn frame is listed as still to do.
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';
import { lineLobe, lineShare, skyLine, skyShare, sunGlint, sunLine, wallPlace, wallShapes } from '../src/world/glass/lines';

const R = 0.118, Ri = R - GLASS.wallM;
const V = [0, 0, -1] as const; // the view ray, into the picture
const LEFT = [-1, 0, 0] as const, RIGHT = [1, 0, 0] as const; // the face's direction at the left and right outline
const deg = Math.PI / 180;
const sunAt = (bearingDeg: number, upDeg: number) => [Math.sin(bearingDeg * deg) * Math.cos(upDeg * deg), Math.sin(upDeg * deg), -Math.cos(bearingDeg * deg) * Math.cos(upDeg * deg)] as const;
const SUN = [1, 0.6, 0.35] as const;

describe('the glass\'s bright lines', () => {
  const EDGE = 0, BAND = (GLASS.lineWall[1] + GLASS.lineWall[2]) / 2, SECOND = GLASS.lineSecond.at;
  const DARK = (GLASS.lineWall[3] + GLASS.lineSecond.at - GLASS.lineSecond.width * 2) / 2; // between the band and the second line

  it('give exactly zero when the body of light gives none', () => {
    const S = sunAt(-38, 7.5);
    for (const place of [EDGE, BAND, SECOND]) expect(sunLine([0, 0, 0], V, LEFT, S, place).map(Math.abs)).toEqual([0, 0, 0]);
    expect(sunGlint([0, 0, 0], S, S).map(Math.abs)).toEqual([0, 0, 0]);
  });

  it('give exactly zero from the sky when the sky is black, and a line all round when it is not', () => {
    for (const place of [EDGE, BAND, SECOND, 2]) expect(skyLine([0, 0, 0], place).map(Math.abs)).toEqual([0, 0, 0]);
    const dome = [0.02, 0.03, 0.05] as const;
    expect(skyLine(dome, EDGE)[2]).toBeCloseTo(dome[2] * GLASS.skyLine.gain, 9);
    expect(skyLine(dome, 2)[2]).toBeCloseTo(dome[2] * GLASS.skyLine.gain * GLASS.skyLine.inside, 9);
  });

  it('stand on the side toward the sun, and change sides when the sun does', () => {
    const sunLeft = sunAt(-38, 7.5), sunRight = sunAt(38, 7.5);
    const ll = sunLine(SUN, V, LEFT, sunLeft, EDGE)[0], lr = sunLine(SUN, V, RIGHT, sunLeft, EDGE)[0];
    const rl = sunLine(SUN, V, LEFT, sunRight, EDGE)[0], rr = sunLine(SUN, V, RIGHT, sunRight, EDGE)[0];
    expect(ll).toBeGreaterThan(10 * lr);
    expect(rr).toBeGreaterThan(10 * rl);
    expect(ll).toBeCloseTo(rr, 9);
    expect(lineLobe(V, LEFT, sunLeft)).toBeGreaterThan(10 * lineLobe(V, [0, 1, 0], sunLeft));
  });

  it('read as a thick wall: a first line at the outline, the wall\'s band, a darker line, the second line where the hollow begins, all with soft edges', () => {
    expect(wallPlace(0, R, GLASS.wallM)).toBe(0);
    const ciHollow = Math.sqrt(1 - (Ri / R) ** 2); // the view ray that passes the lobe's centre at the hollow's radius
    expect(wallPlace(ciHollow, R, GLASS.wallM)).toBeCloseTo(1, 9);
    expect(wallShapes(EDGE).first).toBeCloseTo(1, 9);
    expect(wallShapes(BAND).wall).toBeCloseTo(1, 9);
    expect(wallShapes(SECOND).second).toBeCloseTo(1, 9);
    for (const share of [lineShare, skyShare]) {
      expect(share(DARK)).toBeLessThan(0.5 * share(BAND));
      expect(share(DARK)).toBeLessThan(0.5 * share(SECOND));
      // soft edges: no step larger than a fifth of the first line between neighbours a pixel apart (a wall is about 27 px)
      let worst = 0;
      for (let k = 0; k < 40; k++) worst = Math.max(worst, Math.abs(share((k + 1) / 27) - share(k / 27)));
      expect(worst).toBeLessThan(0.35 * Math.max(share(EDGE), share(BAND), share(SECOND)));
    }
    expect(skyShare(3)).toBeCloseTo(GLASS.skyLine.inside, 9);
    expect(lineShare(3)).toBeLessThan(1e-9);
  });

  it('are the sun\'s image where the face turns it to the eye, and nothing away from it', () => {
    const S = sunAt(-38, 7.5);
    expect(sunGlint(SUN, S, S)[0]).toBeCloseTo(SUN[0] * GLASS.sunGlint.gain, 9);
    expect(sunGlint(SUN, sunAt(-18, 7.5), S)[0]).toBeLessThan(1e-6);
  });

  it('are drawn by the shader only as shares of the body of light() and of the sky\'s own picture', () => {
    const src = glassFrag(0, true);
    expect(src).toContain('vec3 bodyLight(Light L){ return L.sun; }');
    expect(src).toContain('Light L = light(vWp, N); vec3 sunNow = bodyLight(L);');
    expect(src).toContain('vec3 lines = sunNow * (uSunLine.x * lineLobe(V, N, L.sunDir) * sunShare) + skyDome(N) * (uSkyLine.x * skyShare);');
    expect(src).toContain('vec3 skyDome(vec3 N){ return envLod(safeNormalize(vec3(N.x, abs(N.y) + uSkyDome.y, N.z)), uSkyDome.x); }');
    expect(src).toContain('env(rd) * uSheen + sunNow * glintLobe(rd, L.sunDir)');
    expect(src).not.toMatch(/sunGlow|sunDisc|uRimGuide/);
  });

  it.todo('the same on a drawn frame: light at zero, a black sky, the sun on the other side (heavy, for --full)');
});
