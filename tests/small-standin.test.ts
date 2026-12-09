// The lead's order of Dec 6, 2026, 12:44 AM MT: an hour whose icon code this folder does not make showed a named
// stand-in body, never nothing. Dec 8, 2026, 4:08 AM MT: the last of the codes is made and the stand-in is out of the
// code; this file now holds what ended it: every icon code the data layer can hand has a make of its own, in the hours'
// list and on the hour ring, on every size.
import { describe, expect, it } from 'vitest';
import { type Scale } from '../src/world/family/geometry';
import { draws, piecesOf, type Where } from '../src/world/small/index';
import { DRAWN_CODES, HELD_GLYPH_PLACES, ICON_CODE } from '../src/world/small/settings';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './helpers';

/** Every icon code the data layer can hand (src/data/codes.ts), read from its text, never typed. */
const CODES = [...new Set(readFileSync(join(ROOT, 'src/data/codes.ts'), 'utf8').match(/'I\d\d'/g)!.map((code) => code.slice(1, -1)))].sort();
/** The three places a small thing stands: the list (30 px, small), iPad's ring (medium) and iPhone's ring (small). */
const PLACES: readonly [Where, Scale, number][] = [['box', 'small', 30], ['ring', 'medium', 96], ['ring', 'small', 40]];

describe('the icon codes: none is left to a stand-in', () => {
  it('this folder makes every code the data layer names, and no code the data layer does not name', () => {
    const made = DRAWN_CODES.filter((code) => ICON_CODE.test(code)).sort();
    expect(CODES.length).toBeGreaterThan(0);
    for (const code of CODES) expect(ICON_CODE.test(code), code).toBe(true);
    expect(made).toEqual(CODES);
  });
  it('the stand-in\'s flag, bead and path are out of this folder\'s code', () => {
    for (const file of ['index.ts', 'settings.ts']) {
      const text = readFileSync(join(ROOT, 'src/world/small', file), 'utf8');
      expect(/STAND_IN_CODES_NOT_MADE\s*=/.test(text), file).toBe(false);
      expect(text.includes("'not-made'"), file).toBe(false);
    }
  });
  it('every icon code draws its own make in the list and on both rings', () => {
    for (const code of CODES) {
      expect(draws(code), code).toBe(true);
      for (const [where, scale, px] of PLACES) {
        const pieces = piecesOf(code, 0.03, scale, px, where);
        expect(pieces?.length, `${code} ${where} ${scale}`).toBeGreaterThan(0);
        for (const piece of pieces!) expect(piece.mesh().positions.length, `${code} ${where} ${scale} ${piece.key}`).toBeGreaterThan(0);
      }
    }
  });
  it('a name that is no made code draws nothing', () => {
    for (const name of ['no-such-glyph', '', 'I1', 'I100', 'I00', 'I40']) { expect(draws(name), name).toBe(false); expect(piecesOf(name, 0.03, 'small', 30), name).toBeNull(); }
    // `search` and `pin` are made, and held out of the app's boxes while their places stand on glass panels (settings: HELD_GLYPH_PLACES): a box of theirs is not drawn, the lab view draws them.
    for (const name of HELD_GLYPH_PLACES) { expect(DRAWN_CODES as readonly string[], name).toContain(name); expect(draws(name), name).toBe(false); expect(piecesOf(name, 0.03, 'small', 30)!.length, name).toBeGreaterThan(0); }
    expect([...HELD_GLYPH_PLACES]).toEqual(['search', 'pin']);
  });
});
