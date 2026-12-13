// THE LIQUID OF I31 AND I32 (the approved cuts Free hot and Free cold: a column and a bulb of full red, of full blue; the lead's fault row of Dec 11, 2026, 7:03 PM MT: "the approved cuts are
// glossy glass with vapour; ours are thin pale matte outlines"). Until Dec 12, 2026 the icons' liquid was clear, the scene seen through it, its colour at its rim alone. Held here: the liquid is
// a body that fills it (a mass in the bulb and masses up the column to its top, all inside the liquid's own mesh) in a colour of its own kept of light()'s light (no light of its own: `inner`
// is not set); red when hot, blue when cold; the clear glass over it is drawn thinner than the liquid shows through; hot stands high and cold low, by the cuts.
import { describe, expect, it } from 'vitest';
import { iconThermoLiquid } from '../src/world/family/geometry';
import { dressOf, iconPieces } from '../src/world/family/index';
import { THERMO } from '../src/world/family/settings';

const SPAN = 0.05, SCALES = ['medium', 'small'] as const;
const parts = (code: 'I31' | 'I32', scale: 'medium' | 'small') => { const pieces = iconPieces(code, SPAN, scale, 'one'); return { liquid: pieces.find((piece) => piece.name === 'liquid')!, glass: pieces.find((piece) => piece.name === 'thermo')! }; };

describe('I31 and I32: the liquid is a body of colour', () => {
  it('a mass in the bulb and masses up the column to the liquid\'s top, none over it, no more than the settings\' most', () => {
    for (const scale of SCALES) for (const [code, K] of [['I31', THERMO.hot], ['I32', THERMO.cold]] as const) {
      const { liquid } = parts(code, scale), at = iconThermoLiquid(SPAN, scale, K.level), inBulb = (THERMO.bulb - THERMO.wall[scale]) * SPAN, masses = liquid.milk!.masses;
      expect(masses[0]).toEqual([0, at.foot + inBulb, 0, inBulb]);
      expect(masses.length).toBeGreaterThan(1);
      expect(masses.length).toBeLessThanOrEqual(THERMO.liquid.most);
      for (const [x, y, z] of masses) { expect(x).toBe(0); expect(z).toBe(0); expect(y).toBeGreaterThanOrEqual(at.foot); expect(y).toBeLessThan(at.top); }
      // The column's last mass reaches the top: no clear stretch under the liquid's own top.
      const last = masses[masses.length - 1];
      expect(last[1] + last[3]).toBeGreaterThanOrEqual(at.top);
    }
  });

  it('its colour is kept of light()\'s light: red when hot, blue when cold; it covers what is behind it; no light of its own', () => {
    for (const scale of SCALES) {
      const hot = dressOf(parts('I31', scale).liquid, scale), cold = dressOf(parts('I32', scale).liquid, scale);
      expect(hot.milk!.tint).toEqual(THERMO.hot.keeps); expect(cold.milk!.tint).toEqual(THERMO.cold.keeps);
      expect(THERMO.hot.keeps[0]).toBeGreaterThan(10 * Math.max(THERMO.hot.keeps[1], THERMO.hot.keeps[2]));
      expect(THERMO.cold.keeps[2]).toBeGreaterThan(2 * THERMO.cold.keeps[1]); expect(THERMO.cold.keeps[2]).toBeGreaterThan(10 * THERMO.cold.keeps[0]);
      for (const keeps of [THERMO.hot.keeps, THERMO.cold.keeps]) for (const v of keeps) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1); }
      for (const dress of [hot, cold]) { expect(dress.milk!.cover).toBeGreaterThan(0.9); expect(dress.inner).toBeUndefined(); expect(dress.fire).toBeUndefined(); }
    }
  });

  it('the clear glass over it is drawn thin; hot stands high, cold low', () => {
    for (const scale of SCALES) for (const code of ['I31', 'I32'] as const) expect(parts(code, scale).glass.opacity).toBe(THERMO.glass);
    expect(THERMO.glass).toBeLessThan(0.5);
    expect(THERMO.hot.level).toBeGreaterThan(0.6); expect(THERMO.cold.level).toBeLessThan(0.5);
  });
});
