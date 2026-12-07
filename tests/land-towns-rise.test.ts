// THE TOWNS' LIGHTS WHILE THE LAND RISES (src/world/land/towns.ts, THE HOLD AT THE WATER; src/world/land/index.ts,
// `comeDropM`): a land that comes late rises out of the water as one body, and no town stands lit on bare sea. A speck is
// lit only once the ground under it is over the water.
import { describe, expect, it } from 'vitest';
import { buildLandMeshOf, comeDropM, landBox, landSamplers, speckOverCut, townSpecks, townsCutM, TOWNS_HOLD, TOWNS_VERT, type LandLay } from '../src/world/land/index';
import { COME, TOWNS, WATER_CUT } from '../src/world/land/settings';
import { baked, fields, rectangle, testLay } from './land-shared';

describe('the towns\' lights while the land rises', () => {
  it('no speck is lit at share 0, and at every share a speck is lit only where its ground is over the water', async () => {
    const land = await baked();
    const read = landSamplers(land), box = landBox(land);
    const about: LandLay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
    const mesh = buildLandMeshOf(land.sheet.country, rectangle, about, { cellMetres: fields.grid.cellMetres, wallM: 0.07, samplers: read, box, stepTexels: 8 });
    const made = townSpecks(land.sheet.towns!, fields.grid, rectangle, land.sheet.country, about, mesh.topAt, read);
    const count = made.townOf.length, level = WATER_CUT.levelM;
    expect(count).toBeGreaterThan(400);
    // The shader's rule is the one counted here, and the specks lie nearer their ground than the land starts under the water.
    expect(TOWNS_HOLD).toBe('step(uShow.y, world.y)');
    expect(TOWNS_VERT).toContain(`* ${TOWNS_HOLD};`);
    expect(TOWNS.liftM).toBeLessThan(COME.underM);
    const lit = (share: number): { lit: number; wrong: number; groundOver: number } => {
      const drop = comeDropM(share, mesh.highest.y), cut = townsCutM(share, level);
      let n = 0, wrong = 0, over = 0;
      for (let i = 0; i < count; i++) {
        const y = made.specks[i * 5 + 1]! + drop, ground = y - TOWNS.liftM;
        const shows = speckOverCut(y, cut);
        if (shows) n += 1;
        if (ground >= level + 1e-9) over += 1;
        // Lit with its ground under the water (by more than a float's rounding): the fault.
        if (shows && ground < level - 1e-9) wrong += 1;
      }
      return { lit: n, wrong, groundOver: over };
    };
    expect(comeDropM(0, mesh.highest.y)).toBeCloseTo(-(mesh.highest.y + COME.underM), 12);
    expect(lit(0)).toEqual({ lit: 0, wrong: 0, groundOver: 0 });
    let before = 0;
    for (let k = 1; k <= 40; k++) {
      const at = lit(k / 40);
      expect(at.wrong).toBe(0);
      expect(at.lit).toBeGreaterThanOrEqual(before);   // the towns come on as their ground comes up, none goes out
      expect(at.lit).toBeLessThanOrEqual(at.groundOver + 1);
      before = at.lit;
    }
    // At rest the land is in its place, the cut is the land's own and every speck is lit.
    expect(comeDropM(1, mesh.highest.y)).toBe(0);
    expect(townsCutM(1, level)).toBe(level);
    expect(lit(1).lit).toBe(count);
    // On the way up some are lit and some are not: the hold is by the ground's height, not one switch for all.
    let between = 0;
    for (let k = 1; k < 400; k++) { const n = lit(k / 400).lit; if (n > 0 && n < count) between += 1; }
    expect(between).toBeGreaterThan(0);
  });
});
