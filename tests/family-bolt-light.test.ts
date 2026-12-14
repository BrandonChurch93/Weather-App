// The bolt's own light (kit/spec/MOTION.md 4.4, `bolt`: "The glass bolt always holds a low light that crawls from its top to its tip once per 2 beats"; small: "glow swells and falls once per 2 beats";
// reduced motion: "Glow swells once per loop"). A first form (Brandon's order of Dec 11, 2026: the missing parts first): src/world/family/motion.ts `boltLight`, settings BOLT.pulse.
import { describe, expect, it } from 'vitest';
import { boltImage, dressOf, iconPieces } from '../src/world/family';
import { boltLight, boltPulse } from '../src/world/family/motion';
import { BOLT } from '../src/world/family/settings';
import { GLASS } from '../src/world/glass/settings';
import { LIGHTNING } from '../src/world/light/lightning';

describe('family-bolt-light: the storm icons\' bolt holds a light that crawls', () => {
  it('crawls four times a loop at the medium size, never under its low light, and closes with the loop', () => {
    expect(BOLT.pulsesPerLoop).toBe(4);
    for (let n = 0; n <= 200; n += 1) {
      const loop = n / 200, now = boltLight(loop, false, false);
      expect(now.at).toBeCloseTo(boltPulse(loop), 12);
      expect(now.level).toBeGreaterThanOrEqual(BOLT.pulse.low - 1e-9);
      expect(now.level).toBeLessThanOrEqual(1 + 1e-9);
    }
    // The step from the tip back to the top is no jump of light: both ends stand at the low light.
    expect(boltLight(0.25 - 1e-6, false, false).level).toBeCloseTo(boltLight(0.25, false, false).level, 4);
    expect(boltLight(0.125, false, false).level).toBeCloseTo(1, 9);
    expect(boltLight(1, false, false).level).toBeCloseTo(boltLight(0, false, false).level, 9);
  });

  it('at the small size it stands and swells once a crawl; with reduced motion once a loop', () => {
    for (const loop of [0, 0.1, 0.4, 0.9]) { expect(boltLight(loop, true, false).at).toBeNull(); expect(boltLight(loop, false, true).at).toBeNull(); }
    expect(boltLight(0, true, false).level).toBeCloseTo(BOLT.pulse.low, 9);
    expect(boltLight(0.125, true, false).level).toBeCloseTo(1, 9);
    expect(boltLight(0.25, true, false).level).toBeCloseTo(BOLT.pulse.low, 9);
    expect(boltLight(0.5, false, true).level).toBeCloseTo(1, 9);
    expect(boltLight(0.25, false, true).level).toBeLessThan(1);
  });

  it('is one bell of the glass\'s own light within, in the lightning\'s colour, on the bolt\'s middle line from its top to its tip', () => {
    for (const code of ['I17', 'I18'] as const) for (const scale of ['medium', 'small'] as const) {
      const span = 0.1, bolt = iconPieces(code, span, scale, 'one').find((piece) => piece.name === 'bolt')!;
      expect(bolt.pulse, `${code} ${scale}`).toBeDefined();
      const own = dressOf(bolt, scale).inner!.own!;
      expect(own[0] / own[2]).toBeCloseTo(LIGHTNING.rgb[0] / LIGHTNING.rgb[2], 9);
      expect(own[1] / own[2]).toBeCloseTo(LIGHTNING.rgb[1] / LIGHTNING.rgb[2], 9);
      const H = span * BOLT.heightShare, top = bolt.pulse!.lights(0, 1, 1), tip = bolt.pulse!.lights(1, 1, 1), whole = bolt.pulse!.lights(null, 0.5, 2);
      expect(top).toHaveLength(1);
      expect(top.length).toBeLessThanOrEqual(GLASS.innerMost);
      expect(top[0].at[1]).toBeCloseTo(0.5 * H, 9);
      expect(tip[0].at[1]).toBeCloseTo(-0.5 * H, 9);
      expect(top[0].amount).toBeCloseTo(BOLT.pulse.amount, 9);
      expect(whole[0].amount).toBeCloseTo(BOLT.pulse.amount, 9);
      expect(whole[0].radiusM).toBeGreaterThan(top[0].radiusM);
    }
  });

  it('I19\'s bolt, one draw with the crescent, carries it in the crescent\'s dress', () => {
    const both = iconPieces('I19', 0.1, 'medium', 'one').find((piece) => piece.name === 'moon-bolt')!;
    expect(both.pulse).toBeDefined();
    expect(both.inner).toBeDefined();
    expect(dressOf(both, 'medium').inner!.own).toEqual(both.inner!.own);
  });

  // The lead's D1388 (Dec 13, 2026): the pulse stays whole on the icon; its picture in the sea is held, so the ground under the row's day word is not lifted at the pulse's peak.
  it('is whole on the icon and held in its image in the sea', () => {
    expect(boltImage('glass')).toBe(1);
    expect(boltImage('mirror')).toBe(BOLT.pulse.image);
    expect(BOLT.pulse.image).toBeGreaterThan(0);
    expect(BOLT.pulse.image).toBeLessThanOrEqual(0.12);
  });
});
