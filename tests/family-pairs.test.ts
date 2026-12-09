// Group 1 of the 28 codes that took the bead (the lead's ruling of Dec 7, 2026, 10:13 AM MT): I02, I04, I05, I08 and I10 on a plate, each a cloud with one body behind it, of bodies that stand
// (`PAIRS`, `PLACES`). METHOD line 244: a medium object is 6,000 triangles and 2 draws at the most.
import { describe, expect, it } from 'vitest';
import { dressOf, iconPieces, makeOf, moonBody } from '../src/world/family';
import { triangleCount } from '../src/world/family/geometry';
import { BUDGET, BUILT_CODES, CLOUD, MOON, NIGHT_CLOUD, PAIRS, PLACES, PLATE_CODES, SUN, type PlateCode } from '../src/world/family/settings';

const SPAN = 0.05;
const CODES = ['I02', 'I04', 'I05', 'I08', 'I10'] as const;
const BEHIND = { I02: 'sun', I04: 'sun', I05: 'back', I08: 'moon', I10: 'moon' } as const;

describe('family-pairs: group 1, a cloud with one body behind it', () => {
  it('the five are the family\'s on a plate, are not handed to the small things\' drawer, and take the bead no more', () => {
    expect(Object.keys(PAIRS)).toEqual([...CODES]);
    for (const code of CODES) {
      expect((PLATE_CODES as readonly string[]).includes(code)).toBe(true);
      expect((BUILT_CODES as readonly string[]).includes(code)).toBe(false);
      expect(makeOf(code)).toBe('built');
    }
  });

  it('the rows are the numbers authored on the five pictures (a number changed is changed here too, with its picture)', () => {
    expect(PAIRS).toEqual({ I02: [0.684, 0.44], I04: [0.468, 1], I05: [0.62, 0.92], I08: [1, 0.53], I10: [0.58, 0.95] });
    expect(PLACES.I02).toEqual({ sun: [0, 0.08, -0.12], cloud: [-0.145, -0.045, 0.1] });
    expect(PLACES.I04).toEqual({ sun: [0.2, 0.11, -0.12], cloud: [-0.02, -0.04, 0.1] });
    expect(PLACES.I05).toEqual({ back: [0.17, 0.16, -0.12], cloud: [-0.05, -0.07, 0.1] });
    expect(PLACES.I08).toEqual({ moon: [0.01, 0.07, -0.12], cloud: [0.2, -0.165, 0.1] });
    expect(PLACES.I10).toEqual({ moon: [0.26, 0.2, -0.12], cloud: [-0.03, -0.06, 0.1] });
    // MOTION 4.5, I05: the back cloud slides 0.015 m each way on the 0.6 m sculpture, I03's cloud 0.02 m.
    expect(CLOUD.backSlide * CLOUD.slideShare * 0.6).toBeCloseTo(0.015, 9);
  });

  it('each is two draws, the body behind first and then the cloud, inside the table\'s triangles at both sizes', () => {
    for (const code of CODES) for (const scale of ['medium', 'small'] as const) {
      const pieces = iconPieces(code as PlateCode, SPAN, scale, 'one');
      expect(pieces.map((piece) => piece.place)).toEqual([BEHIND[code], 'cloud']);
      expect(pieces[1].name).toBe('cloud');
      // Two pieces of one icon never share a name: a dress is kept by its piece's name.
      expect(pieces[0].name).not.toBe('cloud');
      expect(pieces.reduce((sum, piece) => sum + piece.draws, 0)).toBe(2);
      expect(pieces.reduce((sum, piece) => sum + piece.draws, 0)).toBeLessThanOrEqual(BUDGET.medium.draws);
      expect(pieces.reduce((sum, piece) => sum + triangleCount(piece.mesh), 0)).toBeLessThanOrEqual(BUDGET[scale].triangles);
      // The body behind stands behind the cloud, and each place the row names is a piece's.
      const places = PLACES[code as PlateCode] as Readonly<Record<string, readonly [number, number, number]>>;
      expect(Object.keys(places).sort()).toEqual([BEHIND[code], 'cloud'].sort());
      expect(places[BEHIND[code]][2]).toBeLessThan(places.cloud[2]);
    }
  });

  it('every body stays inside the icon\'s span across (a body past it would stand over the next plate\'s icon on a narrow row)', () => {
    for (const code of CODES) {
      const [behind, cloud] = PAIRS[code], places = PLACES[code as PlateCode] as Readonly<Record<string, readonly [number, number, number]>>;
      // Half of what each body is wide, in spans: the sun's ray tips, the crescent's outer circle, a cloud's width.
      const half = BEHIND[code] === 'sun' ? behind * SUN.rayToShare.small : BEHIND[code] === 'moon' ? behind * MOON.radiusShare : behind / 2;
      expect(Math.abs(places[BEHIND[code]][0]) + half).toBeLessThanOrEqual(0.51);
      expect(Math.abs(places.cloud[0]) + cloud / 2).toBeLessThanOrEqual(0.52);
    }
  });

  it('the bodies are the ones that stand: I01\'s sun with its fire, I06\'s crescent with its own light and I06\'s dress, I17\'s dark cloud; the cloud before a sun takes it as the nearby light', () => {
    for (const code of ['I02', 'I04'] as const) {
      const [sun, cloud] = iconPieces(code, SPAN, 'medium');
      expect(sun.fire).toBe(true);
      expect(sun.tint).toBe('amber');
      // The same dress as I03's sun of the same width, to 12 figures: the width comes here by a division and a product (`SUN.behindShare`, not a power of two since Dec 8, 2026), which may differ in the last bit.
      const near = (dress: unknown) => JSON.parse(JSON.stringify(dress, (_key, value) => (typeof value === 'number' ? Number(value.toPrecision(12)) : value)));
      expect(near(dressOf(sun, 'medium'))).toEqual(near(dressOf(iconPieces('I03', SPAN * (PAIRS[code][0] / SUN.behindShare), 'medium')[0], 'medium')));
      expect(dressOf(cloud, 'medium').milk).toBeDefined();
    }
    for (const code of ['I08', 'I10'] as const) {
      const [moon, cloud] = iconPieces(code, SPAN, 'medium'), alone = moonBody(SPAN * PAIRS[code][0], 'medium');
      expect(dressOf(moon, 'medium')).toEqual(alone.dress);
      // I09's lighter mesh (the crescent with a cloud's 3,380 triangles must stay inside 6,000).
      expect(triangleCount(moon.mesh)).toBe(2 * NIGHT_CLOUD.moon.medium.stations * NIGHT_CLOUD.moon.medium.around);
      expect(moon.inner).toBeDefined();
      expect(cloud.inner).toBeUndefined();
      expect(cloud.opacity).toBeUndefined();
    }
    const [back, front] = iconPieces('I05', SPAN, 'medium'), white = iconPieces('I12', SPAN * PAIRS.I05[0], 'medium', 'one', CLOUD.backDetail.medium)[0];
    // The white cloud at the back cloud's size, cut less fine (`CLOUD.backDetail`), its vapour returning `CLOUD.backBright` of the light and no other word of its dress changed (the lead's fault of
    // Dec 7, 2026, 11:44 AM MT: I17's dark cloud stood here, a black hole by night).
    expect(CLOUD.backBright).toBe(0.4);
    const worn = dressOf(back, 'medium'), whole = dressOf(white, 'medium');
    expect(worn.milk!.bright).toBeCloseTo(whole.milk!.bright * CLOUD.backBright, 12);
    expect({ ...worn, milk: { ...worn.milk!, bright: 0 } }).toEqual({ ...whole, milk: { ...whole.milk!, bright: 0 } });
    expect(triangleCount(back.mesh)).toBeLessThan(triangleCount(front.mesh));
    expect(dressOf(front, 'medium')).not.toEqual(dressOf(back, 'medium'));
  });
});
