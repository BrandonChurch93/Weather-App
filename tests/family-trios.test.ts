// Group 2 of the 28 codes that took the bead, the three of three bodies (the lead's ruling of Dec 7, 2026, 12:47 PM MT, (d)): I14 (Showers), I15 (Showers at night) and I18 (Thunderstorm with sun) on a
// plate (`TRIOS`, `PLACES`). METHOD line 244: a medium object is 6,000 triangles and 2 draws at the most, so the body behind and what hangs under the cloud are one mesh of pieces, as I19's are.
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { dressOf, iconPieces, makeOf } from '../src/world/family';
import { triangleCount } from '../src/world/family/geometry';
import { BOLT, BUDGET, BUILT_CODES, DROPS, MOON, PLACES, PLATE_CODES, SUN, TRIOS, TRIO_LOOKS, type PlateCode } from '../src/world/family/settings';

const SPAN = 0.05;
const CODES = ['I14', 'I15', 'I18'] as const;
const BEHIND = { I14: 'sun', I15: 'moon', I18: 'sun' } as const;
const UNDER = { I14: 'drop', I15: 'drop', I18: 'bolt' } as const;

describe('family-trios: group 2, a body behind a cloud with drops or a bolt under it', () => {
  it('the three are the family\'s on a plate, are not handed to the small things\' drawer, and take the bead no more', () => {
    expect(Object.keys(TRIOS)).toEqual([...CODES]);
    for (const code of CODES) {
      expect((PLATE_CODES as readonly string[]).includes(code)).toBe(true);
      expect((BUILT_CODES as readonly string[]).includes(code)).toBe(false);
      expect(makeOf(code)).toBe('built');
    }
  });

  it('the rows are the numbers authored on the three pictures (a number changed is changed here too, with its picture)', () => {
    expect(TRIOS).toEqual({ I14: [0.52, 0.96, 10], I15: [0.495, 0.94], I18: [0.53, 0.86] });
    expect(TRIO_LOOKS).toEqual({ behind: [0, 1], drop: [0, 0], bolt: [1, 0] });
    expect(PLACES.I14).toEqual({ sun: [0.246, 0.31, -0.12], cloud: [-0.02, 0.15, 0], drop: [0, 0, 0] });
    expect(PLACES.I15).toEqual({ moon: [0.292, 0.289, -0.12], cloud: [-0.018, 0.14, 0], drop: [0, 0, 0] });
    expect(PLACES.I18).toEqual({ sun: [0.243, 0.203, -0.12], cloud: [-0.072, 0.117, 0], bolt: [-0.07, -0.28, 0] });
  });

  it('each is two draws, the body behind with what hangs under the cloud as one mesh of pieces and then the cloud, inside the table\'s triangles at both sizes and the glass\'s most pieces', () => {
    for (const code of CODES) for (const scale of ['medium', 'small'] as const) {
      const pieces = iconPieces(code as PlateCode, SPAN, scale, 'one');
      expect(pieces.map((piece) => [piece.name, piece.place])).toEqual([[`${BEHIND[code]}-under`, BEHIND[code]], ['cloud', 'cloud']]);
      expect(pieces.reduce((sum, piece) => sum + piece.draws, 0)).toBe(BUDGET.medium.draws);
      expect(pieces.reduce((sum, piece) => sum + triangleCount(piece.mesh), 0)).toBeLessThanOrEqual(BUDGET[scale].triangles);
      const parts = pieces[0].parts!, count = UNDER[code] === 'drop' ? DROPS.lanes.length : 1;
      expect(parts.map((part) => part.place)).toEqual([BEHIND[code], ...Array.from({ length: count }, () => UNDER[code])]);
      expect(parts.map((part) => part.look)).toEqual([TRIO_LOOKS.behind, ...Array.from({ length: count }, () => TRIO_LOOKS[UNDER[code]])]);
      if (UNDER[code] === 'drop') expect(parts.slice(1).map((part) => part.lane)).toEqual(DROPS.lanes.map((_, lane) => lane));
      expect(new Set(pieces[0].mesh.piece!).size).toBe(parts.length);
      expect(parts.length).toBeLessThanOrEqual(GLASS.piecesMost);
      // The body behind stands behind the cloud, and each place the row names is a piece's.
      const places = PLACES[code as PlateCode] as Readonly<Record<string, readonly [number, number, number]>>;
      expect(Object.keys(places).sort()).toEqual([BEHIND[code], UNDER[code], 'cloud'].sort());
      expect(places[BEHIND[code]][2]).toBeLessThan(places.cloud[2]);
    }
  });

  it('every body stays inside the icon\'s span across (a body past it would stand over the next plate\'s icon on a narrow row)', () => {
    for (const code of CODES) {
      const [behind, cloud] = TRIOS[code], places = PLACES[code as PlateCode] as Readonly<Record<string, readonly [number, number, number]>>;
      const half = BEHIND[code] === 'sun' ? behind * SUN.rayToShare : behind * MOON.radiusShare;
      expect(Math.abs(places[BEHIND[code]][0]) + half).toBeLessThanOrEqual(0.51);
      expect(Math.abs(places.cloud[0]) + cloud / 2).toBeLessThanOrEqual(0.51);
    }
  });

  it('the bodies are the ones that stand: I01\'s sun with its fire, I06\'s crescent with its own light, I12\'s drops, I17\'s bolt with its pale body told from where the sun stands, I12\'s and I17\'s clouds', () => {
    const sun = iconPieces('I01', SPAN * TRIOS.I14[0] / SUN.aloneShare, 'medium')[0];
    for (const code of ['I14', 'I18'] as const) {
      const [behind, cloud] = iconPieces(code as PlateCode, SPAN, 'medium', 'one');
      expect(behind.fire).toBe(true);
      expect(dressOf(behind, 'medium').pieceLook).toBe(true);
      expect(dressOf(cloud, 'medium').milk!.near).toBe(code === 'I14' ? dressOf(iconPieces('I03', SPAN, 'medium')[1], 'medium').milk!.near : undefined);
    }
    expect(iconPieces('I14' as PlateCode, SPAN, 'medium', 'one')[0].acrossM).toBeCloseTo(sun.acrossM!, 12);
    const moon = iconPieces('I15' as PlateCode, SPAN, 'medium', 'one')[0];
    expect(moon.inner).toBeDefined();
    expect(moon.milk).toBeUndefined();
    const storm = iconPieces('I18' as PlateCode, SPAN, 'medium', 'one'), own = iconPieces('I17', SPAN, 'medium');
    // The bolt's pale body: one mass, I17's own, where the bolt stands from the sun (the model's middle).
    expect(storm[0].milk!.masses).toEqual([[(PLACES.I18.bolt[0] - PLACES.I18.sun[0]) * SPAN, (PLACES.I18.bolt[1] - PLACES.I18.sun[1]) * SPAN, (PLACES.I18.bolt[2] - PLACES.I18.sun[2]) * SPAN, SPAN * BOLT.heightShare * BOLT.body.massShare]]);
    expect({ ...storm[0].milk!, masses: [] }).toEqual({ ...own[1].milk!, masses: [] });
    // The dark cloud is I17's at the row's size: the same dress but for what goes by its width.
    expect(dressOf(storm[1], 'medium').milk!.bright).toBe(dressOf(own[0], 'medium').milk!.bright);
  });
});
