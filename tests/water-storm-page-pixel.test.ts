import { describe, expect, it } from 'vitest';
import { STORM_SLOPE_GLSL } from '../src/world/water/storm';

// KINDS, Dec 11, 2026, 10:57 PM MT: a still of iPhone Now under Windy at 3 times the pixels stood with the week's words
// on white foam. MEASURED on main f51c0441, frame 0, the lowest 15 % of the frame: white 4.05 % of the pixels at 1
// time, 10.36 % at 3 times. The foam was read from the tile's copy that fits the screen's pixel.
describe('the storm\'s foam on a screen with more pixels', () => {
  it('reads the page\'s own pixel: the screen\'s pixel times the screen\'s pixels to one of the page\'s', () => {
    expect(STORM_SLOPE_GLSL).toContain('float pageT = 1.0 / max(uCam.x * uPix, 1e-6);');
  });
  it('takes the crest\'s fall from the copy that fits the page\'s pixel', () => {
    expect(STORM_SLOPE_GLSL).toContain('float lodF = max(clamp(log2(max(reach * pageT / float(FOOTA) / (uTile.z * longerT), 1.0)), 0.0, top), 1.0);');
    expect(STORM_SLOPE_GLSL).not.toContain('float lodF = max(lodT, 1.0);');
  });
  it('takes the ragged edge from the copy that fits the page\'s pixel', () => {
    expect(STORM_SLOPE_GLSL).toContain('max(clamp(log2(max(foot * footK * pageT / uTile.w, 1.0)), 0.0, top), 1.0)).b - 0.5)');
    expect(STORM_SLOPE_GLSL).not.toContain('max(lodB, 1.0)).b');
  });
});
