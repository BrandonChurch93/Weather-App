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

  // LAB (the lead's D1804 (2), Dec 14, 2026; the world's builder's form of the small icons' builder's draft): a piece's share of the body's own lights, a third number of its look.
  it('LAB (D1804): give a piece its share of the body\'s own lights only in a dress that names it', () => {
    const lit = glassFrag(1, false, 'solid', false, { small: true, body: 0, pieceLook: true, gleam: 4 });
    const shared = glassFrag(1, false, 'solid', false, { small: true, body: 0, pieceLook: true, gleam: 4, pieceOwn: true });
    // A dress that names none: no word of it, the lights' line as it was.
    expect(plain).not.toContain('vPieceOwn');
    expect(looked).not.toContain('vPieceOwn');
    expect(lit).not.toContain('vPieceOwn');
    expect(lit).toContain('* gleamAt(Wp, V) * (1.0 - min(F, 1.0)); //');
    // Named: the one line of the lights is times the piece's share, and nothing else of the text differs.
    expect(shared).toContain('varying float vPieceOwn;\n');
    expect(shared).toContain('* gleamAt(Wp, V) * (1.0 - min(F, 1.0)) * vPieceOwn; //');
    expect(shared.replace('varying float vPieceOwn;\n', '').replace(' * vPieceOwn; //', '; //')).toBe(lit);
    // Named with no lights of its own: no word (the share has nothing to scale).
    expect(glassFrag(1, false, 'solid', false, { small: true, body: 0, pieceLook: true, pieceOwn: true })).toBe(looked);
    // The vertex text carries it under its own word alone.
    expect(GLASS_VERT).toContain('#ifdef GLASS_PIECE_OWN\nuniform float uPieceOwn[GLASS_PIECES]; varying float vPieceOwn;\n#endif');
    expect(GLASS_VERT).toContain('#ifdef GLASS_PIECE_OWN\n  vPieceOwn = uPieceOwn[int(aPiece + 0.5)];\n#endif');
    // The dress: its own word, for a dress of looks with lights; 1 where a piece gives no third number.
    expect(dress).toContain("if (opts.pieceOwn && !(opts.pieceLook && opts.inner)) throw new Error('dressGlass: `pieceOwn` is for a dress that names `pieceLook` and `inner`');");
    expect(dress).toContain('if (opts.pieceOwn && pieced.defines) pieced.defines.GLASS_PIECE_OWN = 1;');
    expect(dress).toContain('if (opts.pieceOwn) own.uPieceOwn = ownU;');
    expect(dress).toContain('if (opts.pieceOwn) ownU.value[i] = (look as readonly number[] | undefined)?.[2] ?? 1;');
  });
});
