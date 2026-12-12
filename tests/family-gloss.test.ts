// THE GLOSS OF THE GUESTS' PALE BODIES, A FIRST STEP (the lead's 7:03 PM MT, Dec 11, 2026: "the approved cuts are glossy glass with vapour; ours are thin pale matte outlines").
// I25's ribbons and I27's bars wear `GLOSS` (settings.ts, where the trials and what is still not the picture's stand); the other pale bodies are as they were.
import { describe, expect, it } from 'vitest';
import { dressOf, iconPieces } from '../src/world/family';
import { BOLT, CLOUD, GLOSS, WIND } from '../src/world/family/settings';

const SPAN = 0.05, named = (code: 'I25' | 'I27' | 'I21', name: string, scale: 'medium' | 'small') => iconPieces(code, SPAN, scale, 'one').find((piece) => piece.name === name)!;

describe('family-gloss: the ribbons and the bars as glass with a light on it', () => {
  it('I25\'s ribbons: the gloss\'s glint at the medium scale alone, its sheen, a band along the middle, a thinner body and a finer outline', () => {
    const medium = dressOf(named('I25', 'wind', 'medium'), 'medium'), small = dressOf(named('I25', 'wind', 'small'), 'small');
    expect(medium.glint).toEqual(GLOSS.glint);
    expect(small.glint).not.toEqual(GLOSS.glint);
    for (const dress of [medium, small]) {
      expect(dress.sheen).toBe(GLOSS.sheen);
      expect(dress.tube).toEqual(GLOSS.ribbon.tube);
      expect(dress.blur).toBe(GLOSS.ribbon.blur);
      expect(dress.rim).toBe(GLOSS.ribbon.rim);
      expect(dress.rimThin).toBe(GLOSS.ribbon.rimThin);
      expect(dress.milk!.cover).toBeCloseTo(BOLT.body.cover * WIND.cover * GLOSS.ribbon.cover, 12);
    }
  });

  it('I27\'s bars: a fuller body, hardly an outline, the same band a little brighter; its cloud is the family\'s own', () => {
    for (const scale of ['medium', 'small'] as const) {
      const bars = dressOf(named('I27', 'bars', scale), scale), cloud = dressOf(named('I27', 'cloud', scale), scale);
      expect(bars.tube).toEqual(GLOSS.bar.tube);
      expect(bars.rim).toBe(GLOSS.bar.rim);
      expect(bars.rimThin).toBeUndefined();
      expect(bars.sheen).toBe(GLOSS.sheen);
      expect(bars.milk!.cover).toBeCloseTo(BOLT.body.cover * GLOSS.bar.cover, 12);
      expect(cloud.sheen).toBeUndefined();
      if (scale === 'medium') expect(cloud.glint).toEqual(CLOUD.glint);
    }
  });

  it('the band is not at the outline and no number of the gloss is one that bloomed in the trials (a band over 2, a glint of 400)', () => {
    for (const G of [GLOSS.ribbon, GLOSS.bar]) { expect(G.tube.inShare).toBeGreaterThanOrEqual(0.4); expect(G.tube.amount).toBeLessThanOrEqual(2); }
    expect(GLOSS.glint.gain).toBeLessThan(400);
  });

  it('I21\'s ribbons are as they were: the bolt\'s rim, no band, no sheen of their own', () => {
    const wind = dressOf(named('I21', 'wind', 'medium'), 'medium');
    expect(wind.rim).toBe(BOLT.rim);
    expect(wind.tube).toBeUndefined();
    expect(wind.sheen).toBeUndefined();
  });
});
