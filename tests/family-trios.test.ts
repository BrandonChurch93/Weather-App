// Group 2 of the 28 codes that took the bead, the three of three bodies (the lead's ruling of Dec 7, 2026, 12:47 PM MT, (d)): I14 (Showers), I15 (Showers at night) and I18 (Thunderstorm with sun) on a
// plate (`TRIOS`, `PLACES`). METHOD line 244: a medium object is 6,000 triangles and 2 draws at the most. The three are THREE draws, one more than the table's, by the lead's ruling of Dec 7, 2026,
// 4:18 PM MT ("no more than one more draw for each such icon"): the first making kept the two draws by one mesh of pieces under the body behind's dress and met four programs no other icon has.
import { describe, expect, it } from 'vitest';
import { dressOf, iconPieces, makeOf } from '../src/world/family';
import { triangleCount } from '../src/world/family/geometry';
import { BUDGET, BUILT_CODES, MOON, PLACES, PLATE_CODES, SUN, TRIOS, type PlateCode } from '../src/world/family/settings';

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
    expect(TRIOS).toEqual({ I14: [0.468, 0.96, 10], I15: [0.495, 0.94], I18: [0.477, 0.86] });
    expect(PLACES.I14).toEqual({ sun: [0.246, 0.31, -0.12], cloud: [-0.02, 0.15, 0] });
    expect(PLACES.I15).toEqual({ moon: [0.292, 0.289, -0.12], cloud: [-0.018, 0.14, 0] });
    expect(PLACES.I18).toEqual({ sun: [0.243, 0.203, -0.12], cloud: [-0.072, 0.117, 0], bolt: [-0.07, -0.28, 0] });
  });

  it('each is three draws, one more than the table\'s and no more: the body behind, then the cloud, then what hangs under it as one mesh; inside the table\'s triangles at both sizes', () => {
    for (const code of CODES) for (const scale of ['medium', 'small'] as const) {
      const pieces = iconPieces(code as PlateCode, SPAN, scale, 'one');
      expect(pieces.map((piece) => [piece.name, piece.place])).toEqual([[BEHIND[code], BEHIND[code]], ['cloud', 'cloud'], [UNDER[code] === 'drop' ? 'drops' : 'bolt', UNDER[code]]]);
      expect(pieces.reduce((sum, piece) => sum + piece.draws, 0)).toBe(BUDGET.medium.draws + 1);
      expect(pieces.reduce((sum, piece) => sum + triangleCount(piece.mesh), 0)).toBeLessThanOrEqual(BUDGET[scale].triangles);
      // No piece is a mesh of pieces under another's dress: each wears the dress it has on its own plate.
      for (const piece of pieces) expect(piece.parts).toBeUndefined();
      // The body behind stands behind the cloud, and each place the row names is a piece's.
      const places = PLACES[code as PlateCode] as Readonly<Record<string, readonly [number, number, number]>>;
      expect(Object.keys(places).sort()).toEqual([BEHIND[code], 'cloud', ...(UNDER[code] === 'bolt' ? ['bolt'] : [])].sort());
      expect(places[BEHIND[code]][2]).toBeLessThan(places.cloud[2]);
    }
  });

  it('every body stays inside the icon\'s span across (a body past it would stand over the next plate\'s icon on a narrow row)', () => {
    for (const code of CODES) {
      const [behind, cloud] = TRIOS[code], places = PLACES[code as PlateCode] as Readonly<Record<string, readonly [number, number, number]>>;
      const half = BEHIND[code] === 'sun' ? behind * SUN.rayToShare.small : behind * MOON.radiusShare;
      expect(Math.abs(places[BEHIND[code]][0]) + half).toBeLessThanOrEqual(0.51);
      expect(Math.abs(places.cloud[0]) + cloud / 2).toBeLessThanOrEqual(0.51);
    }
  });

  it('the bodies are the ones that stand, each told what it is told on a plate that stands: a pair\'s sun or crescent, I03\'s or I12\'s cloud, I12\'s drops, I17\'s dark cloud and bolt (so no program of the three\'s own)', () => {
    // What the glass is told of a piece, but for what goes by its size and its place (the numbers of length, and the cloud's own masses and lines).
    const told = (piece: ReturnType<typeof iconPieces>[number]) => JSON.stringify(dressOf(piece, 'medium'), (key, value) => (typeof value === 'number' || key === 'lobes' || key === 'masses' ? 0 : value));
    const rain = iconPieces('I12', SPAN, 'medium', 'one'), storm = iconPieces('I17', SPAN, 'medium'), pairSun = iconPieces('I02' as PlateCode, SPAN, 'medium')[0], pairMoon = iconPieces('I10' as PlateCode, SPAN, 'medium')[0];
    // I14's white cloud has a sun behind it, so it is told what I03's cloud is (the sun's ball as its nearby light); I15's is I12's own.
    const own = { I14: [pairSun, iconPieces('I03', SPAN, 'medium')[1], rain[1]], I15: [pairMoon, rain[0], rain[1]], I18: [pairSun, storm[0], storm[1]] } as const;
    for (const code of CODES) {
      const pieces = iconPieces(code as PlateCode, SPAN, 'medium', 'one');
      pieces.forEach((piece, n) => expect(told(piece), `${code} ${piece.name}`).toBe(told(own[code][n])));
    }
    // The sun behind I14's white cloud lights it as I03's does; I18's dark cloud takes none, as I17's.
    expect(dressOf(iconPieces('I14' as PlateCode, SPAN, 'medium', 'one')[1], 'medium').milk!.near).toBe(dressOf(iconPieces('I03', SPAN, 'medium')[1], 'medium').milk!.near);
    expect(dressOf(iconPieces('I18' as PlateCode, SPAN, 'medium', 'one')[1], 'medium').milk!.near).toBe(dressOf(storm[0], 'medium').milk!.near);
    expect(iconPieces('I15' as PlateCode, SPAN, 'medium', 'one')[0].inner).toBeDefined();
  });
});
