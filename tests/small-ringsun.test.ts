// The ring's whole sun (src/world/small/settings.ts: RING_SUN): on the hour ring I01 is the family's own sun in the
// family's own dress, changed only by the ring's table, a row a size. The family's numbers are read here from the
// family's own pieces, never typed.
import { describe, expect, it } from 'vitest';
import { dressOf, iconPieces } from '../src/world/family';
import { piecesOf } from '../src/world/small';
import { SUN } from '../src/world/family/settings';
import { RING_SUN, RING_SUN_RAYS } from '../src/world/small/settings';

const SPAN = 0.02;
const sizes = [['small', 32, RING_SUN.small], ['medium', 49, RING_SUN.medium]] as const;
const sunOf = (pieces: ReturnType<typeof piecesOf>) => pieces!.find((piece) => piece.key === 'sun')!;

describe("the small things: the ring's whole sun", () => {
  it("is the family's sun at the table's size, in the family's dress times the table", () => {
    for (const [scale, px, look] of sizes) {
      const family = iconPieces('I01', SPAN * look.size, scale, 'one', undefined, undefined, { rays: SUN.kindRays }).find((piece) => piece.name === 'sun')!, theirs = dressOf(family, scale);
      const ours = sunOf(piecesOf('I01', SPAN, scale, px, 'ring'));
      // The mesh is the family's own, at the ring's size, with the twelve rays of the ring's pictures (the family's count for a kind's sun, read).
      expect(ours.mesh().positions, scale).toEqual(family.mesh.positions);
      const dress = ours.dress, fire = dress.fire!, their = theirs.fire!;
      expect(dress.absorbPerM, scale).toEqual(theirs.absorbPerM!.map((depth, colour) => depth * look.amber[colour]!));
      expect(fire.rgb, scale).toEqual(their.rgb.map((light) => light * look.glow));
      expect([dress.rim, dress.rimThin, dress.rimTint, fire.ballRim, fire.ballRimThin], scale).toEqual([look.rim, look.rimThin, look.tint, look.ballRim, look.ballRimThin]);
      expect(fire.skinTimes, scale).toBe(look.skinTimes ?? their.skinTimes);
      // The seed beads are the family's, their whole amount times the table's (0: none seen).
      expect(dress.bubbles, scale).toEqual(theirs.bubbles && { ...theirs.bubbles, gain: theirs.bubbles.gain * look.beads });
      // No option of the glass is added or dropped, so the glass's text for it is the family's and no program is made for it (the lead's condition of Dec 7, 2026, 7:05 AM MT).
      expect(Object.keys(dress).filter((name) => name !== 'rimTint').sort(), scale).toEqual(Object.keys(theirs).filter((name) => name !== 'rimTint').sort());
      // The rays' middle line is the glass's own `fire.rayLine`, a number in a uniform and no text of its own: where the table names it, it is the table's; all the fire's other names are the family's.
      expect(Object.keys(fire).filter((name) => name !== 'rayLine').sort(), scale).toEqual(Object.keys(their).filter((name) => name !== 'rayLine').sort());
      expect(fire.rayLine, scale).toEqual(look.rayLine ?? their.rayLine);
      expect(dress.milk, scale).toBeUndefined();
      // All else of the family's dress stands: its body, its grade, its fire's shape.
      const { rgb: _a, skinTimes: _b, ballRim: _c, ballRimThin: _d, rayLine: _i, ...shape } = fire, { rgb: _e, skinTimes: _f, ballRim: _g, ballRimThin: _h, rayLine: _j, ...theirShape } = their;
      expect(shape, scale).toEqual(theirShape);
      expect([dress.body, dress.grade, dress.floorM, dress.blur, dress.reachM, dress.glint], scale).toEqual([theirs.body, theirs.grade, theirs.floorM, theirs.blur, theirs.reachM, theirs.glint]);
    }
  });
  it("touches the ring's whole sun alone: the list's I01 and the ring's sun behind a cloud stay the family's", () => {
    for (const [scale, px] of sizes) {
      const family = iconPieces('I01', SPAN, scale, 'one').find((piece) => piece.name === 'sun')!;
      expect(sunOf(piecesOf('I01', SPAN, scale, px, 'box')).dress, scale).toEqual(dressOf(family, scale));
      const behind = iconPieces('I03', SPAN, scale, 'one').find((piece) => piece.name === 'sun')!;
      expect(sunOf(piecesOf('I03', SPAN, scale, px, 'ring')).dress, scale).toEqual(dressOf(behind, scale));
    }
  });
  it("reaches less far with its rays on iPhone alone, by the family's own shape word: the ball, the dress and every other sun stay", () => {
    const look = RING_SUN.small, reach = RING_SUN_RAYS.iphone;
    // The family's own sun with its rays' far end times the layout's number (the family's number read, never typed).
    const family = iconPieces('I01', SPAN * look.size, 'small', 'one', undefined, undefined, { rays: SUN.kindRays, rayToShare: SUN.rayToShare * reach }).find((piece) => piece.name === 'sun')!;
    const whole = sunOf(piecesOf('I01', SPAN, 'small', 32, 'ring')), short = sunOf(piecesOf('I01', SPAN, 'small', 32, 'ring', 1, false, reach));
    expect(short.mesh().positions).toEqual(family.mesh.positions);
    expect(reach).toBeLessThan(1);
    const far = (mesh: { positions: ArrayLike<number> }) => { let most = 0; for (let i = 0; i < mesh.positions.length; i += 3) most = Math.max(most, Math.hypot(mesh.positions[i]!, mesh.positions[i + 1]!)); return most; };
    expect(far(short.mesh())).toBeLessThan(far(whole.mesh()));
    // The dress is the whole sun's, to the number, and the mesh has as many points: nothing is made or dropped.
    expect(short.dress).toEqual(whole.dress);
    expect(short.mesh().positions.length).toBe(whole.mesh().positions.length);
    // The list's sun and a sun behind a cloud do not take the number.
    expect(sunOf(piecesOf('I01', SPAN, 'small', 32, 'box', 1, false, reach)).mesh().positions).toEqual(sunOf(piecesOf('I01', SPAN, 'small', 32, 'box')).mesh().positions);
    expect(sunOf(piecesOf('I03', SPAN, 'small', 32, 'ring', 1, false, reach)).mesh().positions).toEqual(sunOf(piecesOf('I03', SPAN, 'small', 32, 'ring')).mesh().positions);
  });
  it("reaches farther with its rays on iPad, at both of its sizes, by the same word: the dress stays", () => {
    const reach = RING_SUN_RAYS.ipad;
    expect(reach).toBeGreaterThan(1);
    for (const [scale, px, look] of sizes) {
      const family = iconPieces('I01', SPAN * look.size, scale, 'one', undefined, undefined, { rays: SUN.kindRays, rayToShare: SUN.rayToShare * reach }).find((piece) => piece.name === 'sun')!;
      const whole = sunOf(piecesOf('I01', SPAN, scale, px, 'ring')), long = sunOf(piecesOf('I01', SPAN, scale, px, 'ring', 1, false, reach));
      expect(long.mesh().positions).toEqual(family.mesh.positions);
      expect(long.dress).toEqual(whole.dress);
    }
  });
  it('is lit by light() alone: no lamp of its own, and its inner light is never over the family\'s', () => {
    for (const [scale, px, look] of sizes) {
      const piece = sunOf(piecesOf('I01', SPAN, scale, px, 'ring'));
      expect(piece.lights, scale).toBeUndefined();
      expect(look.glow, scale).toBeLessThanOrEqual(1);
    }
  });
});
