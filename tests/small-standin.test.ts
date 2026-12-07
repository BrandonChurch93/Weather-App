// The lead's order of Dec 6, 2026, 12:44 AM MT: an hour whose icon code this folder does not make shows a named
// stand-in body, never nothing, in the hours' list and on the hour ring, on every size.
import { describe, expect, it } from 'vitest';
import { triangleCount, type Scale } from '../src/world/family/geometry';
import { draws, isStandIn, piecesOf, type Where } from '../src/world/small/index';
import { DRAWN_CODES, HELD_GLYPH_PLACES, ICON_CODE, STAND_IN_CODES_NOT_MADE } from '../src/world/small/settings';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './helpers';

/** Every icon code the data layer can hand (src/data/codes.ts), read from its text, never typed. */
const CODES = [...new Set(readFileSync(join(ROOT, 'src/data/codes.ts'), 'utf8').match(/'I\d\d'/g)!.map((code) => code.slice(1, -1)))].sort();
/** The three places a small thing stands: the list (30 px, small), iPad's ring (medium) and iPhone's ring (small). */
const PLACES: readonly [Where, Scale, number][] = [['box', 'small', 30], ['ring', 'medium', 96], ['ring', 'small', 40]];

describe('the codes not made yet', () => {
  it('the flag stands, and the data layer names more codes than this folder makes', () => {
    expect(STAND_IN_CODES_NOT_MADE).toBe(true);
    expect(CODES.length).toBeGreaterThan(DRAWN_CODES.filter((code) => ICON_CODE.test(code)).length);
    for (const code of CODES) expect(ICON_CODE.test(code), code).toBe(true);
  });
  it('every icon code draws something in the list and on both rings: its own make or the one stand-in body', () => {
    let drawn = 0;
    for (const code of CODES) {
      expect(draws(code), code).toBe(true);
      for (const [where, scale, px] of PLACES) expect(piecesOf(code, 0.03, scale, px, where)?.length, `${code} ${where} ${scale}`).toBeGreaterThan(0);
      drawn += 1;
    }
    expect(drawn).toBe(CODES.length);
  });
  it('the stand-in is one body for all of them: one draw, still, no light of its own, within a small thing\'s triangles', () => {
    const standIns = CODES.filter(isStandIn);
    expect(standIns.length).toBe(CODES.length - DRAWN_CODES.filter((code) => ICON_CODE.test(code)).length);
    for (const [where, scale, px] of PLACES) {
      const first = piecesOf(standIns[0], 0.03, scale, px, where)!;
      expect(first.length).toBe(1);
      expect(first[0].lights).toBeUndefined();
      expect(first[0].dress.fire).toBeUndefined();
      expect(first[0].dress.inner).toBeUndefined();
      expect(triangleCount(first[0].mesh())).toBeLessThanOrEqual(1200);
      expect(first[0].pose({ loop: 0, px, windMph: null })).toEqual(first[0].pose({ loop: 0.37, px, windMph: 9 }));
      for (const code of standIns) {
        const pieces = piecesOf(code, 0.03, scale, px, where)!;
        expect(pieces.length, code).toBe(1);
        expect([...pieces[0].mesh().positions], code).toEqual([...first[0].mesh().positions]);
        expect(pieces[0].dress, code).toEqual(first[0].dress);
      }
    }
  });
  it('a code this folder makes is never the stand-in, and a name that is no icon code draws nothing', () => {
    for (const code of DRAWN_CODES) expect(isStandIn(code), code).toBe(false);
    for (const name of ['no-such-glyph', '', 'I1', 'I100']) { expect(draws(name), name).toBe(false); expect(piecesOf(name, 0.03, 'small', 30), name).toBeNull(); }
    // `search` and `pin` are made, and held out of the app's boxes while their places stand on glass panels (settings: HELD_GLYPH_PLACES): a box of theirs is not drawn, the lab view draws them.
    for (const name of HELD_GLYPH_PLACES) { expect(DRAWN_CODES as readonly string[], name).toContain(name); expect(draws(name), name).toBe(false); expect(piecesOf(name, 0.03, 'small', 30)!.length, name).toBeGreaterThan(0); }
    expect([...HELD_GLYPH_PLACES]).toEqual(['search', 'pin']);
  });
});
