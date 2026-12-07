// The week row's cost on a live page (the lead's order of Dec 7, 2026, 12:20 AM MT, fault 163): the table's authored numbers, pinned, and what they come to.
import { describe, expect, it } from 'vitest';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { plateMesh, triangleCount } from '../src/world/family/geometry';
import { rowCost } from '../src/world/family/index';
import { PLATE, ROW_COST } from '../src/world/family/settings';
import { PLATE_THICK_SHARE } from '../src/scenes/now/settings';

const W = 0.1, plate = (turned?: { steps: number; arcSteps: number; rimSteps: number }): number => triangleCount(plateMesh(W, W * PLATE_THICK_SHARE, turned));

describe("the week row's cost by layout and level", () => {
  it('is drawn whole in a capture, at the final tier and on Desktop', () => {
    expect(rowCost({ layout: 'iphone', tier: 'low', capture: true })).toBeNull();
    expect(rowCost({ layout: 'ipad', tier: 'final', capture: false })).toBeNull();
    for (const tier of ['low', 'medium', 'high']) expect(rowCost({ layout: 'desktop', tier, capture: false })).toBeNull();
    expect(rowCost({ layout: 'iphone', tier: 'low', capture: false })).toBe(ROW_COST.iphone.low);
  });

  it('pins the turnings and the passes that were authored', () => {
    expect(ROW_COST).toEqual({
      iphone: {
        low: { plate: { steps: 32, arcSteps: 3, rimSteps: 8 }, platePasses: ['mirror', 'glass'], iconPasses: ['glass'] },
        medium: { plate: { steps: 48, arcSteps: 4, rimSteps: 10 }, platePasses: ['mirror', 'glass'], iconPasses: ['glass'] },
        high: { platePasses: ['mirror', 'glass'], iconPasses: ['glass'] },
      },
      ipad: {
        low: { plate: { steps: 40, arcSteps: 3, rimSteps: 8 }, platePasses: ['mirror', 'glass'], iconPasses: ['glass'] },
        medium: { plate: { steps: 48, arcSteps: 4, rimSteps: 10 }, platePasses: ['mirror', 'glass'], iconPasses: ['glass'] },
        high: { platePasses: ['mirror', 'glass'], iconPasses: ['mirror', 'glass'] },
      },
    });
  });

  it('names only passes of the glass, the glass pass in every row, the plates in the mirror in every row, and the back pass in none', () => {
    for (const layout of Object.values(ROW_COST)) for (const row of Object.values(layout)) {
      for (const name of [...row.platePasses, ...row.iconPasses]) expect(GLASS_PASSES as readonly string[]).toContain(name);
      expect(row.platePasses).toEqual(['mirror', 'glass']);
      expect(row.iconPasses).toContain('glass');
      expect(row.iconPasses).not.toContain('glass-back');
    }
  });

  it("pins the plate's triangles at each turning; the whole plate is PLATE's own", () => {
    expect(plate()).toBe(4608);
    expect(plate(PLATE)).toBe(4608);
    expect(plate(ROW_COST.iphone.low.plate)).toBe(1344);
    expect(plate(ROW_COST.ipad.low.plate)).toBe(1680);
    expect(plate(ROW_COST.iphone.medium.plate)).toBe(2400);
    expect(plate(ROW_COST.ipad.medium.plate)).toBe(2400);
  });

  it("holds the seven plates' share of the triangles under each cell's share with the icons' measured part beside it", () => {
    // The icons' triangles a pass on the showcase's week, MEASURED at the draw calls on a live page (Dec 7, 2026): iPhone 4,552, iPad 26,912. The shares are the lead's.
    const icons = { iphone: 4552, ipad: 26912 }, share = { iphone: { low: 31500, high: 73500 }, ipad: { low: 52500, high: 126000 } };
    for (const layout of ['iphone', 'ipad'] as const) for (const tier of ['low', 'high'] as const) {
      const row = ROW_COST[layout][tier];
      expect(7 * row.platePasses.length * plate(row.plate) + row.iconPasses.length * icons[layout]).toBeLessThanOrEqual(share[layout][tier]);
    }
  });
});
