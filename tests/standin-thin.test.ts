// The far parts and the wide parts of air are thin stand-ins (fault 85, Q48): a deck, a bank or a band staged across the whole
// frame is drawn as its box's lines alone, so the type that stands before it reads. The rule is `AIR_WIDE_SHARE`'s, in
// src/world/standin/settings.ts; the proof in pixels is `tests/standin-type.mjs`.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInCorners } from '../src/world/standin';
import { AIR_WIDE_SHARE, SHAPES, THIN_CORNER_SHARE, THIN_SEEN_SHARES } from '../src/world/standin/settings';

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

/**
 * The parts the stand-in drawer still draws: the rows of parts/PARTS.json whose state is `stand-in`. A built part has no
 * entry in the stand-in's tables any more (the give-back of Dec 7, 2026, by the lead's word of 10:45 AM MT: the built rows'
 * entries are out), so the rule is held for the rows that are left.
 */
const standIn = new Set((JSON.parse(readFileSync('parts/PARTS.json', 'utf8')) as { parts: { name: string; state: string }[] }).parts.filter((row) => row.state === 'stand-in').map((row) => row.name));

describe('the thin stand-ins', () => {
  it('finds the kinds\' far parts and parts of air', () => {
    expect(staged.filter((one) => one.how === 'farAway').length).toBeGreaterThanOrEqual(10);
    // 6 until Dec 11, 2026: dust's box of air is out (the lead's order of 1:13 PM MT; the sky's brown wall stands for it).
    expect(staged.filter((one) => one.how === 'inAir').length).toBeGreaterThanOrEqual(5);
    expect(staged.filter((one) => one.how === 'inAir' && one.widths === null)).toEqual([]);
  });

  it('every far part that is still a stand-in is thin', () => {
    const far = staged.filter((one) => one.how === 'farAway' && standIn.has(one.part));
    // At least 1 until Dec 11, 2026: the last far stand-in was built (order 278: missing parts first); none is left, the rule stands for one that comes.
    expect(far.length).toBeGreaterThanOrEqual(0);
    expect(far.filter((one) => !(one.part in THIN_SEEN_SHARES))).toEqual([]);
  });

  it('every part of air that is still a stand-in and wider than the rule\'s share of the sculpture is thin, and a narrower one is a body', () => {
    const air = staged.filter((one) => one.how === 'inAir');
    // At least 1 until Dec 11, 2026: dust's box of air was the last wide stand-in of air and is out; none is left, the rule stands for one that comes.
    expect(air.filter((one) => standIn.has(one.part) && one.widths! > AIR_WIDE_SHARE).length).toBeGreaterThanOrEqual(0);
    expect(air.filter((one) => standIn.has(one.part) && one.widths! > AIR_WIDE_SHARE && !(one.part in THIN_SEEN_SHARES))).toEqual([]);
    expect(air.filter((one) => one.widths! <= AIR_WIDE_SHARE && one.part in THIN_SEEN_SHARES)).toEqual([]);
  });

  it('a thin part is a box, seen at a share between none and whole', () => {
    for (const [part, share] of Object.entries(THIN_SEEN_SHARES)) {
      expect(part in SHAPES, part).toBe(false);
      expect(share, part).toBeGreaterThan(0);
      expect(share, part).toBeLessThan(1);
    }
  });

  it('a thin part\'s lines are its box\'s corners alone: 24 ticks, each from a corner along one edge, none the length of an edge', () => {
    const points = standInCorners();
    expect(points.length).toBe(8 * 3 * 2 * 3);
    expect(THIN_CORNER_SHARE).toBeGreaterThan(0);
    expect(THIN_CORNER_SHARE).toBeLessThan(0.25);
    const seen = new Set<string>();
    for (let n = 0; n < points.length; n += 6) {
      const from = points.slice(n, n + 3);
      const to = points.slice(n + 3, n + 6);
      // It starts at a corner of the unit box and runs along one axis alone, inward, by the named share.
      for (const value of from) expect(Math.abs(value)).toBe(0.5);
      const moved = from.map((value, axis) => to[axis] - value);
      expect(moved.filter((step) => step !== 0).length).toBe(1);
      const axis = moved.findIndex((step) => step !== 0);
      expect(moved[axis]).toBeCloseTo(-Math.sign(from[axis]) * THIN_CORNER_SHARE, 12);
      seen.add(`${from.join(',')} ${axis}`);
    }
    expect(seen.size).toBe(24);
  });
});
