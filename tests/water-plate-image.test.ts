// water-plate-image (the lead, Dec 6, 7:35 AM MT). In the pictures a plate's image in the water is near black with a
// few glints; ours stood as a lit band. One named setting dims the tight image alone, and a second keeps
// the glints. This pins the setting's bounds and the one line of the sea's read that uses it: the image's light is
// dimmed, its cover (the alpha) is not, so it goes toward black and not toward the sea, and it is dimmed before the
// column is mixed in, so the column keeps its own dimming.
import { describe, expect, it } from 'vitest';
import { backgroundFrag } from '../src/world/water/shaders';
import { WATER } from '../src/world/water/settings';

describe('water-plate-image', () => {
  it('the share of its light the tight image keeps is bounded', () => {
    expect(WATER.plateImageDim).toBeGreaterThanOrEqual(0.1); // never to nothing: the image is a dark picture, not a hole
    expect(WATER.plateImageDim).toBeLessThanOrEqual(1); // never lighter than the mirrored light
  });
  it('a glint keeps its whole light: the window is ordered and stands over the plate\'s lit face', () => {
    const [from, by] = WATER.plateImageGlint;
    expect(from).toBeGreaterThanOrEqual(1); // under 1 the plate's lit rim, a line the plate's whole width, came back
    expect(by).toBeGreaterThan(from);
    expect(by).toBeLessThanOrEqual(8);
  });
  it('the shader dims the image\'s light alone, before the column is mixed in', () => {
    const src = backgroundFrag(WATER.trains);
    expect(src).toContain('uniform vec3 uPlateDim;');
    const line = 'm.rgb *= mix(uPlateDim.x, 1.0, smoothstep(uPlateDim.y, uPlateDim.z, max(m.r, max(m.g, m.b))));';
    expect(src.split(line).length).toBe(2); // once
    expect(src.indexOf('vec4 m = texture2D(uMirror, muv + mo);')).toBeLessThan(src.indexOf(line));
    expect(src.indexOf(line)).toBeLessThan(src.indexOf('m = mix(m, soft / max(sum, 1e-4)'));
    expect(src).not.toContain('m.a *= mix(uPlateDim');
  });
});
