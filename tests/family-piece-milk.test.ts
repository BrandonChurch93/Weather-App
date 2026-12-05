// A piece's share of the body's milk (the lead's D247 piece, Dec 5, 2026; agreed with the world's builder by mail):
// a body of pieces drawn in one draw (./src/world/glass/dress.ts, `pieceLook`) gives each piece a share of the mass.
// The glass's vertex shader hands it on (vPieceLook.x) and the world's head names it PIECE_MILK; the family's line in
// the SOLID branch multiplies the mass's cover by it. What is tested here is the text: the cover is the mass's only
// door into the colour, so share 0 leaves what the clear glass gave and share 1 leaves the line as it was; and a
// dress that names no pieceLook compiles the factor as 1.0. That such a dress draws the same pixels is the gate's
// own (the three stills and the determinism hashes, in the builder's report).
import { describe, expect, it } from 'vitest';
import { glassFrag } from '../src/world/glass/shaders';

const BEFORE = 'float am = uMilkLook.x * deep * hollowIn;';
const NOW = 'float am = uMilkLook.x * deep * hollowIn * PIECE_MILK;';
const FALLBACK = '#ifndef PIECE_MILK\n#define PIECE_MILK 1.0\n#endif\n';
const NAMED = '#define PIECE_MILK vPieceLook.x\n';
const MIX = 'trans = trans * (1.0 - am) + Lm * (am * uMilk.w);';
/** The words between the mass's start and its end. */
const milkOf = (text: string): string => text.slice(text.indexOf('#ifndef PIECE_MILK'), text.indexOf(MIX) + MIX.length);
/** The mass's last line, reckoned as the shader does, one channel. */
const mixed = (trans: number, light: number, cover: number, share: number, bright: number): number => { const am = cover * share; return trans * (1 - am) + light * (am * bright); };

describe('a piece\'s share of the milk', () => {
  const plain = glassFrag(0, false, 'solid', false, { small: true, body: 3 });
  const pieced = glassFrag(0, false, 'solid', false, { small: true, body: 3, pieceLook: true });

  it('share 0 is clear glass and share 1 is the mass as today: the cover is the mass\'s only door', () => {
    expect(pieced).toContain(NAMED); expect(pieced).toContain(NOW);
    // The name is given before the mass asks for it, so the fallback does not take its place.
    expect(pieced.indexOf(NAMED)).toBeGreaterThan(0); expect(pieced.indexOf(NAMED)).toBeLessThan(pieced.indexOf(FALLBACK));
    // The share is used once, on the cover, and the cover reaches the colour by one line only.
    const milk = milkOf(pieced);
    expect(milk.split('PIECE_MILK').length - 1).toBe(2 + 1); // two in the fallback's own words, one on the cover
    expect(milk.split(/\bam\b/).length - 1).toBe(3); expect(milk).toContain(MIX);
    expect(milk.split('trans =').length - 1).toBe(1);
    for (const [trans, light] of [[0.2, 3.0], [1.5, 0.4], [0.0, 9.0]] as const) {
      expect(mixed(trans, light, 0.9, 0, 4.6)).toBe(trans); // share 0: what the clear glass gave, to the bit
      expect(mixed(trans, light, 0.9, 1, 4.6)).toBe(trans * (1 - 0.9) + light * (0.9 * 4.6)); // share 1: the line as it was
    }
  });

  it('a dress that names no pieceLook has the factor as 1.0 and, that aside, the text it had', () => {
    expect(plain).not.toContain('vPieceLook'); expect(plain).toContain(FALLBACK); expect(plain).toContain(NOW);
    const before = plain.replace(FALLBACK, '').replace(NOW, BEFORE);
    expect(before).not.toContain('PIECE_MILK'); expect(before).toContain(BEFORE);
    // Only a body with a mass carries the words at all: the plate, the sun and the big cloud's glass do not.
    for (const text of [glassFrag(0, false, 'solid', false), glassFrag(0, false, 'solid', false, { small: true }), glassFrag(0, false, 'solid', false, { small: true, body: 0 }), glassFrag(1, false, 'shell', false)]) expect(text).not.toContain('PIECE_MILK');
  });
});
