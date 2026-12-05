// One glass path for every body (kit/03-METHOD.md): a dressed mesh is drawn by the large cloud's own shader, with the
// body and the grade as switches, and carries the same bright lines. Held on the shader's text; a drawn frame of a
// dressed ball and disc was looked at by hand and is listed as still to do as a check.
import { describe, expect, it } from 'vitest';
import { glassFrag } from '../src/world/glass/shaders';
import { GLASS_PASSES } from '../src/world/glass/dress';

describe('glass dressed on any closed mesh', () => {
  it('is the cloud\'s own shader with two switches, not a second one', () => {
    const cloud = glassFrag(0, true), solid = glassFrag(1, false, 'solid', false), shell = glassFrag(0, false, 'shell', false);
    expect(cloud).toContain('#define SOLID 0'); expect(cloud).toContain('#define OWN_SHAPE 1');
    expect(solid).toContain('#define SOLID 1'); expect(solid).toContain('#define OWN_SHAPE 0');
    expect(shell).toContain('#define SOLID 0'); expect(shell).toContain('#define OWN_SHAPE 0');
    const body = (s: string) => s.slice(s.indexOf('#define OWN_SHAPE') + 20);
    expect(body(solid)).toBe(body(cloud).replace('#define SPLIT 1', '#define SPLIT 0'));
  });

  it('gives every body the bright lines of the one light', () => {
    for (const src of [glassFrag(1, false, 'solid', false), glassFrag(0, false, 'shell', false)]) {
      expect(src).toContain('vec3 lines = sunNow * (uSunLine.x * (lineLobe(V, N, L.sunDir) * sunShare + sunFar) + sunHeart) + skyLight(N, look) * (uSkyLine.x * skyShare);');
      expect(src).toContain('sunNow * glintLobe(rd, L.sunDir)');
    }
  });

  it('is drawn in the sea\'s mirror, the back pass and the glass pass', () => {
    expect([...GLASS_PASSES]).toEqual(['mirror', 'glass-back', 'glass']);
  });

  it.todo('a dressed solid ball and disc on a drawn frame (heavy, for --full)');
});
