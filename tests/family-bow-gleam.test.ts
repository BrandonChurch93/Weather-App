// THE GLEAM ON I16'S BOW (kit/spec/MOTION.md, the icon parts' table, `bow`: "A gleam runs along the rainbow arc from the water up and over, once per loop", small "Not shown. The bow is steady",
// reduced motion "Kept"). Until Dec 12, 2026 the bow of I16 stood dead. Held here: the pass by its numbers; one band of light inside each band of the bow on that band's own arc, lying along it, from
// the foot at the water up and over; in light()'s colour, none of its own; the same under reduced motion; none at the small scale; no other piece of the icon holds one.
import { describe, expect, it } from 'vitest';
import { dressOf, iconPieces } from '../src/world/family/index';
import { bowGleam } from '../src/world/family/motion';
import { BOW } from '../src/world/family/settings';

const G = BOW.gleam, SPAN = 0.05, RAD = Math.PI / 180;
const bands = (scale: 'medium' | 'small' = 'medium') => iconPieces('I16', SPAN, scale, 'one').filter((piece) => piece.place === 'bow');

describe('I16\'s bow: the gleam, the numbers', () => {
  it('one pass a loop; from the foot to the other end; in and out with nothing of it there; the loop closes', () => {
    expect(G.perLoop).toBe(1);
    expect(bowGleam(0)).toEqual({ at: 0, size: 0 });
    expect(bowGleam(0.5).at).toBeCloseTo(0.5, 12);
    expect(bowGleam(0.5).size).toBeCloseTo(1, 12);
    for (const loop of [0.03, 0.2, 0.61, 0.9]) {
      const now = bowGleam(loop);
      expect(bowGleam(loop + 0.01).at - now.at).toBeCloseTo(0.01 * G.perLoop, 9);
      expect(bowGleam(loop + 1).at).toBeCloseTo(now.at, 9);
      expect(bowGleam(loop + 1).size).toBeCloseTo(now.size, 9);
    }
    expect(bowGleam(0.9999).size).toBeLessThan(0.03);
    expect(bowGleam(0.0001).size).toBeLessThan(0.03);
    // The foot at the water is the bow's lower end: the pass begins lower than it ends.
    expect(Math.sin(BOW.toDeg * RAD)).toBeLessThan(Math.sin(BOW.fromDeg * RAD));
  });
});

describe('I16\'s bow: the light', () => {
  it('one band of light on each band\'s own arc, lying along it, rising from the foot; light()\'s colour; the same under reduced motion; none at the small scale', () => {
    const pieces = bands();
    expect(pieces.map((piece) => piece.name)).toEqual(BOW.takes.map((_, n) => `bow${n}`));
    pieces.forEach((piece, n) => {
      expect(piece.climb, piece.name).toBeDefined();
      expect(piece.climb!.own).toBeUndefined();
      expect(dressOf(piece, 'medium').inner).toEqual({});
      expect(piece.climb!.lights(0, false, 1, 0)).toEqual([]);
      const R = SPAN * (BOW.radiusShare - n * BOW.bandShare * BOW.stepShare);
      let last = -Infinity;
      for (const loop of [0.07, 0.2, 0.5, 0.9]) {
        const lights = piece.climb!.lights(loop, false, 1, 0), now = bowGleam(loop);
        expect(lights).toHaveLength(1);
        const [light] = lights, x = light.at[0] - BOW.at[0] * SPAN, y = light.at[1] - BOW.at[1] * SPAN;
        // On the band's own arc, at the pass's share of it from the foot.
        expect(Math.hypot(x, y)).toBeCloseTo(R, 12);
        expect(Math.atan2(y, x) / RAD).toBeCloseTo(BOW.toDeg + (BOW.fromDeg - BOW.toDeg) * now.at, 9);
        expect(light.at[2]).toBe(0);
        expect(light.radiusM).toBeCloseTo(G.radius * SPAN, 12);
        expect(light.amount).toBeCloseTo(G.amount * now.size, 12);
        // Along the arc: square to the radius, half the band's length long.
        const along = light.along!;
        expect(along[0] * x + along[1] * y).toBeCloseTo(0, 12);
        expect(Math.hypot(along[0], along[1])).toBeCloseTo(G.half * SPAN, 12);
        // Up from the water.
        expect(light.at[1]).toBeGreaterThan(last);
        last = light.at[1];
        expect(piece.climb!.lights(loop, true, 1, 0)).toEqual(lights);
        expect(piece.climb!.lights(loop, false, 12, 30)).toEqual(lights);
      }
    });
    for (const piece of bands('small')) { expect(piece.climb).toBeUndefined(); expect(dressOf(piece, 'small').inner).toBeUndefined(); }
    expect(iconPieces('I16', SPAN, 'medium', 'one').filter((piece) => piece.climb).map((piece) => piece.place)).toEqual(BOW.takes.map(() => 'bow'));
  });
});
