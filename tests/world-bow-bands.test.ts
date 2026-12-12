import { describe, expect, it } from 'vitest';
import { BOW } from '../src/world/light/settings';
import { BOW_FRAG } from '../src/world/light/bow';

// The bow's bands (BOW.bands, Dec 12, 2026): the picture's red stands well over its sky and its cool side lower, so the
// warm side takes more of the bow's light than the cool side, and red is reached before the band's outer edge, where the
// band's own bell has taken the light to nothing.
describe('the bow: its bands', () => {
  it('gives the warm side more of the light than the cool side', () => {
    expect(BOW.bands.warm).toBeGreaterThan(BOW.bands.cool);
    expect(BOW.bands.from).toBeLessThan(BOW.bands.to);
    expect(BOW_FRAG).toContain('float share = mix(0.700, 2.000, smoothstep(0.500, 0.800, s));');
  });
  it('reaches red inside the band, not at its edge', () => {
    expect(BOW.bands.redAt).toBeGreaterThan(0.5);
    expect(BOW.bands.redAt).toBeLessThan(1);
    expect(BOW_FRAG).toContain('spectrum(min(s / 0.800, 1.0)) * share');
  });
});
