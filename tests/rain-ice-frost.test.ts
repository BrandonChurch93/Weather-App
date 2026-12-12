// The ice's frost is lit by the zenith of light() alone. By the horizon's light (the flake's 9 and 70 of the day the
// ice was fitted) the beads lying on the plate stood as saturated blue dots where the approved beads are clear with
// white sparks. MEASURED on the close-up, frame 930, Desktop, the mean of the beads' pixels: 115, 142, 204 by the
// horizon, 120, 152, 184 by the zenith alone, over a plate of 135, 144, 156. No tint: the light is light()'s own.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ICE, SNOW } from '../src/world/weather/settings';

describe('the light of the ice\'s frost', () => {
  it('is the zenith\'s alone: no share of the horizon and none of the sea', () => {
    expect(ICE.frosted.frost.fill).toEqual([70, 0, 0]);
    expect(ICE.frosted.frost.fill[0]).toBeGreaterThan(0); expect(ICE.frosted.frost.fill[1]).toBe(0); expect(ICE.frosted.frost.fill[2]).toBe(0);
  });
  it('names no colour of its own, and the beads keep their thin cover', () => {
    expect('tint' in ICE.frosted.frost).toBe(false); expect('tint' in ICE.glass).toBe(false);
    expect(ICE.glass.cover).toBe(0.25); expect(ICE.frosted.frost.cover).toBe(0.85);
  });
  it('does not move the snow: the flake and the fleck keep their own fills', () => {
    expect(SNOW.glass.frost.fill).toEqual([0, 130, 0]); expect(SNOW.driving.layers.fill).toEqual([0, 70, 0]);
  });
  it('is read by the ice\'s one dress and by nothing else', () => {
    const parts = readFileSync(new URL('../src/world/weather/parts.ts', import.meta.url), 'utf8');
    expect(parts.split('fill: frost.fill').length - 1).toBe(1);
    expect(parts).toContain('frost = ICE.frosted.frost');
  });
});
