import { describe, expect, it } from 'vitest';
import { STORM, STORM_SLOPE_GLSL } from '../src/world/water/storm';

// KINDS, Dec 11, 2026, 3:41 PM MT: under hurricane the week's words stood on white. The white was the storm's foam on
// the water nearer the eye than the plates, where a crest is a few plates long on the screen.
describe('the storm\'s foam before the plates (the week\'s words on white)', () => {
  it('keeps a small share nearer the eye than the plates and is whole by the plates', () => {
    expect(STORM.before.keep).toBeGreaterThan(0);
    expect(STORM.before.keep).toBeLessThanOrEqual(0.3);
    expect(STORM.before.from).toBeLessThan(STORM.before.by);
    expect(STORM.before.by).toBeLessThanOrEqual(1);
  });
  it('is read by the plates\' own depth, after the foam is made', () => {
    const foam = STORM_SLOPE_GLSL.indexOf('stormFoam = uStormLook.a'), before = STORM_SLOPE_GLSL.indexOf('stormFoam *= mix(1.0, mix(');
    expect(foam).toBeGreaterThan(0);
    expect(before).toBeGreaterThan(foam);
    expect(STORM_SLOPE_GLSL).toContain('smoothstep(uStand.x * ');
  });
  it('leaves a frame with no plate all its foam (the Map, the film\'s shots with no week)', () => {
    expect(STORM_SLOPE_GLSL).toContain('step(1e-4, uRow.y));');
  });
});
