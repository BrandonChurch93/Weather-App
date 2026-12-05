import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS_VERT, glassFrag } from '../src/world/glass/shaders';

// Pieces of one draw that differ in look (GlassDress `pieceLook`): per piece a share of the body's milk and a share
// of its absorb colour, so an icon of two looks is one draw an object (METHOD part 11's table; the lead's D237, 2a).
describe('the looks of the pieces of one draw', () => {
  const dress = readFileSync('src/world/glass/dress.ts', 'utf8');
  const plain = glassFrag(1, false, 'solid', false, { small: true, body: 0 });
  const looked = glassFrag(1, false, 'solid', false, { small: true, body: 0, pieceLook: true });

  it('change no text of a body that names none', () => {
    expect(plain).not.toContain('vPieceLook');
    expect(plain).not.toContain('PIECE_MILK');
    expect(plain).toContain('* exp(-uAbsorb * path), refl, F) + face;');
    expect(glassFrag(0, true)).not.toContain('vPieceLook');
  });

  it('go from the piece index to the fragment as two shares', () => {
    expect(GLASS_VERT).toContain('#ifdef GLASS_PIECE_LOOK\nuniform vec2 uPieceLook[GLASS_PIECES]; varying vec2 vPieceLook;\n#endif');
    expect(GLASS_VERT).toContain('#ifdef GLASS_PIECE_LOOK\n  vPieceLook = uPieceLook[int(aPiece + 0.5)];\n#endif');
    expect(looked).toContain('varying vec2 vPieceLook;\n#define PIECE_MILK vPieceLook.x\n');
  });

  it('take the absorb colour by the piece\'s second share, and name the milk\'s share before the milk reads it', () => {
    expect(looked).toContain('* exp(-uAbsorb * (path * vPieceLook.y)), refl, F) + face;');
    expect(looked.indexOf('#define PIECE_MILK vPieceLook.x')).toBeLessThan(looked.indexOf('void main(){'));
  });

  it('are given with the draw, for a mesh of pieces, 1 and 1 where a piece is given none', () => {
    expect(dress).toContain("if (opts.pieceLook && pieces === 0) throw new Error('dressGlass: `pieceLook` is for a mesh of pieces (GlassMesh.piece)');");
    expect(dress).toContain("if (looks && !opts.pieceLook) throw new Error('GlassDress.draw: looks given for pieces, but the dress named no `pieceLook`');");
    expect(dress).toContain('lookU.value[i].set(look?.[0] ?? 1, look?.[1] ?? 1);');
    expect(dress).toContain('if (opts.pieceLook && pieced.defines) pieced.defines.GLASS_PIECE_LOOK = 1;');
  });
});
