import { describe, expect, it } from 'vitest';
import { RAIN } from '../src/world/weather/settings';
import { RAIN_FRAG, RAIN_VERT } from '../src/world/weather/shaders';
import { rainUniforms } from '../src/world/weather/setup';

// The rain is two kinds of mark, hairs and beads, and never a broken dash.
describe('the rain\'s marks', () => {
  it('draws hairs and beads, each from its named settings', () => {
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
    for (const name of ['uHair', 'uHairLen', 'uBead', 'uTail']) {
      expect(u).toHaveProperty(name);
      expect(RAIN_VERT + RAIN_FRAG).toContain(name);
    }
    expect(RAIN.bead.fromMm).toBeGreaterThan(0);
    expect(RAIN.bead.draw).toBeGreaterThan(1);
    expect(RAIN.hair.widthShare).toBeLessThanOrEqual(1);
  });

  it('has no broken dash and no fitted lean', () => {
    expect(RAIN_VERT + RAIN_FRAG).not.toMatch(/uDash|dash/i);
    expect(RAIN).not.toHaveProperty('dash');
    expect(RAIN).not.toHaveProperty('leanDegTimesMm');
  });

  it('keeps the tail behind a falling drop shorter than the shutter\'s whole way', () => {
    expect(RAIN.hair.tailShutter).toBeGreaterThan(0);
    expect(RAIN.hair.tailShutter).toBeLessThanOrEqual(1);
  });
});
