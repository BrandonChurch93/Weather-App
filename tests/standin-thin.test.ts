// The far parts and the wide parts of air are thin stand-ins (fault 85, Q48): a deck, a bank or a band staged across the whole
// frame is drawn as its box's lines alone, so the type that stands before it reads. The rule is `AIR_WIDE_SHARE`'s, in
// src/world/standin/settings.ts; the proof in pixels is `tests/standin-type.mjs`.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AIR_WIDE_SHARE, SHAPES, THIN_SEEN_SHARES } from '../src/world/standin/settings';

const SCENES = 'src/scenes';
/** A part staged by a kind's folder with `farAway` or `inAir`: the kind, the part, the helper and the name of its box's setting. */
const staged = readdirSync(SCENES, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(join(SCENES, entry.name, 'index.ts')) && existsSync(join(SCENES, entry.name, 'settings.ts')))
  .flatMap((entry) => {
    const source = readFileSync(join(SCENES, entry.name, 'index.ts'), 'utf8');
    const settings = readFileSync(join(SCENES, entry.name, 'settings.ts'), 'utf8');
    return [...source.matchAll(/(farAway|inAir)\(ctx, '[^']+', '([^']+)', (\w+)/g)].map((found) => {
      const wide = new RegExp(`export const ${found[3]}\\b[^=]*= \\{[^}]*\\bw: ([\\d.]+)`).exec(settings);
      return { kind: entry.name, how: found[1], part: found[2], widths: wide ? Number(wide[1]) : null };
    });
  });

describe('the thin stand-ins', () => {
  it('finds the kinds\' far parts and parts of air', () => {
    expect(staged.filter((one) => one.how === 'farAway').length).toBeGreaterThanOrEqual(10);
    expect(staged.filter((one) => one.how === 'inAir').length).toBeGreaterThanOrEqual(6);
    expect(staged.filter((one) => one.how === 'inAir' && one.widths === null)).toEqual([]);
  });

  it('every far part is thin', () => {
    const solid = staged.filter((one) => one.how === 'farAway' && !(one.part in THIN_SEEN_SHARES));
    expect(solid).toEqual([]);
  });

  it('every part of air wider than the rule\'s share of the sculpture is thin, and a narrower one is a body', () => {
    const air = staged.filter((one) => one.how === 'inAir');
    expect(air.filter((one) => one.widths! > AIR_WIDE_SHARE && !(one.part in THIN_SEEN_SHARES))).toEqual([]);
    expect(air.filter((one) => one.widths! <= AIR_WIDE_SHARE && one.part in THIN_SEEN_SHARES)).toEqual([]);
  });

  it('a thin part is a box, seen at a share between none and whole', () => {
    for (const [part, share] of Object.entries(THIN_SEEN_SHARES)) {
      expect(part in SHAPES, part).toBe(false);
      expect(share, part).toBeGreaterThan(0);
      expect(share, part).toBeLessThan(1);
    }
  });
});
