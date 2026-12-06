// water-mirror (kit/03-METHOD.md part 3). The kit's whole test is drawn: on flat test water the sculpture's mirror
// image is its picture turned over about the waterline to within 1% of the frame's height. That drawn case is not
// written yet. The default case here is the part of it the sea's read owns, in numbers and in the shader's text:
// on flat water the mirrored picture is read unmoved, and on moving water a thing that stands close behind the
// water point is moved by a small share of what a far thing is (the plates' images stay under their rims).
import { describe, expect, it } from 'vitest';
import config from '../config/showcase.json';
import { backgroundFrag } from '../src/world/water/shaders';
import { WATER } from '../src/world/water/settings';
import { standShare } from '../src/world/water/trains';

describe('water-mirror', () => {
  it('the mirror is read at the pixel\'s own place plus a move that is zero on flat water', () => {
    const src = backgroundFrag(WATER.trains);
    // fault 74: a plate's tight image is pushed by a named share of the long waves alone, the rest the whole slope
    expect(src).toContain('uniform float uPlateSoft;');
    expect(src).toContain('vec2 push = mix(sl, slow, uPlateSoft);');
    expect(src).toContain('vec2 muv = vUv + share * vec2(2.0 * push.x * (-d.y) * uCam.x / uRes.x, 2.0 * push.y * uCam.x / uRes.y);');
    expect(src.indexOf('vec2 slow = ')).toBeLessThan(src.indexOf('vec2 push = '));
    expect(WATER.plateImageSoft).toBeGreaterThanOrEqual(0); expect(WATER.plateImageSoft).toBeLessThanOrEqual(1);
    // the column keeps its own read by the long waves, the sky its own by the whole slope
    expect(src).toContain('vec2 cuv = vUv + share * vec2(2.0 * slow.x * (-d.y) * uCam.x / uRes.x, 2.0 * slow.y * uCam.x / uRes.y);');
    expect(src).toContain('texture2D(uMirror, muv + mo)');
  });

  it('a plate\'s image moves by a small share of the sky\'s; past the sculpture the move is whole', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const near = config.camera.plates[layout].distanceM, far = config.camera.now[layout].distanceM, rim = config.camera.plates[layout].widthM / 2;
      expect(standShare(near - rim, near, far)).toBeLessThan(0.12); // at the plate's front rim
      expect(standShare(near - rim, near, far)).toBeGreaterThan(0);
      expect(standShare(far * 1.2, near, far)).toBe(1);
      let last = -1;
      for (let tz = 0.01; tz < far * 1.5; tz += 0.01) { const s = standShare(tz, near, far); expect(s).toBeGreaterThanOrEqual(0); expect(s).toBeLessThanOrEqual(1); last = s; }
      expect(last).toBe(1);
    }
  });
});
