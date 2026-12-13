// The week row's small thunder icons in one draw (settings: BOLT.one; fault 163: hurricane's week on a live iPhone at `low` drew 93 to 94
// calls for the line's 90, four of its days I17 at two draws each). Where the row's drawer asks for it, a small I17's or I18's dark cloud
// and bolt are one mesh of two pieces under the cloud's dress; the bolt's light is the pulse's own amount as a band along the bolt's line.
// Asked by no other caller, and at the medium size by none: the pieces are as before.
import { describe, expect, it } from 'vitest';
import { dressOf, iconPieces } from '../src/world/family';
import { triangleCount } from '../src/world/family/geometry';
import { BOLT, PLACES } from '../src/world/family/settings';
import { LIGHTNING } from '../src/world/light/lightning';

const SPAN = 0.058;
const one = (code: 'I17' | 'I18', scale: 'small' | 'medium') => iconPieces(code, SPAN, scale, 'one', undefined, undefined, undefined, 'one');
const two = (code: 'I17' | 'I18', scale: 'small' | 'medium') => iconPieces(code, SPAN, scale, 'one');

describe('family-thunder-one: the small dark cloud and its bolt in one draw', () => {
  it('is one draw fewer at the small size where the row asks, and the same pieces everywhere else', () => {
    expect(one('I17', 'small').map((piece) => piece.name)).toEqual(['cloud-bolt']);
    expect(one('I18', 'small').map((piece) => piece.name)).toEqual(['sun', 'cloud-bolt']);
    for (const code of ['I17', 'I18'] as const) {
      const draws = (pieces: ReturnType<typeof two>) => pieces.reduce((sum, piece) => sum + piece.draws, 0);
      expect(draws(one(code, 'small'))).toBe(draws(two(code, 'small')) - 1);
      // Not asked: as before. Asked at the medium size: as before.
      expect(two(code, 'small').map((piece) => piece.name).slice(-2)).toEqual(['cloud', 'bolt']);
      expect(one(code, 'medium').map((piece) => piece.name)).toEqual(two(code, 'medium').map((piece) => piece.name));
      expect(iconPieces(code, SPAN, 'small').map((piece) => piece.name)).toEqual(two(code, 'small').map((piece) => piece.name));
      // No triangle is lost or made: the one mesh is the cloud's and the bolt's.
      const tris = (pieces: ReturnType<typeof two>) => pieces.reduce((sum, piece) => sum + triangleCount(piece.mesh), 0);
      expect(tris(one(code, 'small'))).toBe(tris(two(code, 'small')));
    }
    // I19 is one draw for its crescent and bolt already and is not moved.
    expect(iconPieces('I19', SPAN, 'small', 'one', undefined, undefined, undefined, 'one').map((piece) => piece.name)).toEqual(iconPieces('I19', SPAN, 'small', 'one').map((piece) => piece.name));
  });

  it("wears the cloud's dress: the cloud its own whole, the bolt none of the smoke, the model at the cloud's own middle", () => {
    for (const code of ['I17', 'I18'] as const) {
      const joined = one(code, 'small').at(-1)!, cloud = two(code, 'small').at(-2)!;
      expect(joined.parts).toEqual([{ place: 'cloud', look: [1, 1] }, { place: 'bolt', look: [0, 0] }]);
      expect(joined.about).toBe(true);
      expect(joined.place).toBe('cloud');
      expect(joined.milk).toEqual(cloud.milk);
      expect(joined.tube).toEqual(cloud.tube);
      expect(joined.rim).toBe(cloud.rim);
      const worn = dressOf(joined, 'small'), alone = dressOf(cloud, 'small');
      expect(worn.pieceLook).toBe(true);
      expect(worn.body).toBe(alone.body);
      expect(worn.rim).toBe(alone.rim);
      // The places the two stand at are the row's own, as before.
      expect(Object.keys(PLACES[code])).toEqual(expect.arrayContaining(['cloud', 'bolt']));
    }
  });

  it("lights the bolt by the pulse's own amount in the lightning's colour, as a band along the bolt's own line that ends under the cloud", () => {
    const joined = one('I17', 'small')[0]!, bolt = two('I17', 'small')[1]!, boltM = SPAN * BOLT.heightShare;
    const own = dressOf(joined, 'small').inner!.own!;
    expect(own).toEqual(dressOf(bolt, 'small').inner!.own);
    expect(own[0] / own[2]).toBeCloseTo(LIGHTNING.rgb[0] / LIGHTNING.rgb[2], 9);
    expect(joined.pulse!.most).toBe(bolt.pulse!.most);
    for (const [level, share] of [[1, 1], [BOLT.pulse.low, 1], [1, 0.25]] as const) {
      const lights = joined.pulse!.lights(null, level, share), was = bolt.pulse!.lights(null, level, share);
      expect(lights).toHaveLength(1);
      expect(lights[0]!.amount).toBeCloseTo(was[0]!.amount, 12);
      expect(lights[0]!.amount).toBeCloseTo(BOLT.pulse.amount * level * share, 12);
      // Narrower than the bell it stands for, and a band: it has a length along the bolt.
      expect(lights[0]!.radiusM).toBeCloseTo(BOLT.one.radius * boltM, 12);
      expect(lights[0]!.radiusM).toBeLessThan(was[0]!.radiusM);
      const along = lights[0]!.along!, at = lights[0]!.at;
      // Both ends inside the bolt's own height, the upper end under the bolt's top (the cloud's foot) by more than the band's radius.
      for (const end of [-1, 1]) expect(Math.abs(at[1] + end * along[1])).toBeLessThanOrEqual(boltM / 2);
      expect(boltM / 2 - Math.max(at[1] + along[1], at[1] - along[1])).toBeGreaterThanOrEqual(BOLT.one.radius * boltM);
    }
  });
});
