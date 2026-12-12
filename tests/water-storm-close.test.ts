import { describe, expect, it } from 'vitest';
import { STORM, STORM_SLOPE_GLSL } from '../src/world/water/storm';

// The film's close shots of the storm kinds (13, 16, 18, 19): the sea behind the sculpture stood level under a fine
// net of ripples. With the camera close the storm's swell is read longer, its slope kept.
describe('the storm\'s swell in the close view (the film\'s shots 13, 16, 18, 19)', () => {
  it('is longer with the camera close, by a number over 1', () => {
    expect(STORM.closeLonger).toBeGreaterThan(1);
    expect(STORM.closeLonger).toBeLessThanOrEqual(8);
  });
  it('is 1 times with the camera at rest and through the first of the dive: it begins by the camera\'s nearness, later than the sea\'s close share', () => {
    expect(STORM_SLOPE_GLSL).toContain('float nearT = 1.0 - min(length(uCamPos.xz) / max(uClose.x, 1e-4), 1.0);');
    expect(STORM_SLOPE_GLSL).toContain('float closeT = mix(1.0, ');
    expect(STORM.closeFrom[0]).toBeGreaterThan(0);
    expect(STORM.closeFrom[0]).toBeLessThan(STORM.closeFrom[1]);
    expect(STORM.closeFrom[1]).toBeLessThanOrEqual(0.45); // whole with the dive whole (the nearness there is 0.45 and over on Desktop)
  });
  it('carries the swell\'s length, its peak and its foam\'s step together', () => {
    expect(STORM_SLOPE_GLSL).toContain(' * closeT;\n');
    expect(STORM_SLOPE_GLSL).toContain(' * closeT * gainT / TILE_GAIN_T);');
    expect(STORM_SLOPE_GLSL).toContain(' * closeT;\n'); // restated Dec 11, 2026: the foam's copy is the page pixel's (tests/water-storm-page-pixel.test.ts); it stood ' * closeT; float lodF = max(lodT, 1.0);'
  });
});
