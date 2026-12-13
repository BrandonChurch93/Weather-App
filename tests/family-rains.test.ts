// Group 2 of the 28 codes that took the bead, the rain family (the lead's ruling of Dec 7, 2026, 12:47 PM MT, (d): "rows of shares and places"): I11 (Drizzle) and I13 (Heavy rain) on a plate,
// I12's cloud with the row's own lanes under it (`RAINS`). METHOD line 244: a medium object is 6,000 triangles and 2 draws at the most. kit/spec/MOTION.md 4.4: `beads`, `drops`.
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { iconPieces, makeOf } from '../src/world/family';
import { triangleCount } from '../src/world/family/geometry';
import { dropAt, loopAt } from '../src/world/family/motion';
import { BUDGET, BUILT_CODES, DROPS, PLACES, PLATE_CODES, RAINS, type PlateCode } from '../src/world/family/settings';
import { MOTION } from '../src/world/shared/motion';

const SPAN = 0.05;
const CODES = ['I11', 'I13'] as const;

describe('family-rains: group 2, I12\'s cloud with other drops under it', () => {
  it('the two are the family\'s on a plate, are not handed to the small things\' drawer, and take the bead no more', () => {
    expect(Object.keys(RAINS)).toEqual([...CODES, 'I20', 'I16', 'I22', 'I23']);
    for (const code of CODES) {
      expect((PLATE_CODES as readonly string[]).includes(code)).toBe(true);
      expect((BUILT_CODES as readonly string[]).includes(code)).toBe(false);
      expect(makeOf(code)).toBe('built');
      expect(PLACES[code]).toEqual(PLACES.I12);
    }
  });

  it('the rows are the numbers authored on the two pictures (a number changed is changed here too, with its picture)', () => {
    expect(RAINS.I11.bead).toBe(0.047);
    expect(RAINS.I11.lanes.map((lane) => [lane.x, lane.start])).toEqual([[-0.009, 0], [-0.174, 0.1], [0.171, 0.2], [-0.063, 0.68], [-0.228, 0.66], [0.113, 0.7]]);
    expect(RAINS.I13.leanDeg).toBe(16);
    expect(RAINS.I13.bright).toBe(0.45);
    expect(RAINS.I13.lanes.map((lane) => [lane.x, lane.start, lane.reach, lane.head])).toEqual([[0.002, 0, 1.09, 0.6], [-0.114, 0.05, 0.88, 0.6], [0.113, 0.1, 0.82, 0.6], [-0.206, 0.15, 0.64, 0.6], [0.212, 0.2, 0.72, 0.6]]);
  });

  it('each is two draws, the cloud and then all its drops as one mesh of pieces, inside the table\'s triangles at both sizes and the glass\'s most pieces', () => {
    for (const code of CODES) for (const scale of ['medium', 'small'] as const) {
      const pieces = iconPieces(code as PlateCode, SPAN, scale, 'one');
      expect(pieces.map((piece) => [piece.name, piece.place])).toEqual([['cloud', 'cloud'], ['drops', 'drop']]);
      expect(pieces.reduce((sum, piece) => sum + piece.draws, 0)).toBeLessThanOrEqual(BUDGET.medium.draws);
      expect(pieces.reduce((sum, piece) => sum + triangleCount(piece.mesh), 0)).toBeLessThanOrEqual(BUDGET[scale].triangles);
      expect(new Set(pieces[1].mesh.piece!).size).toBe(RAINS[code].lanes.length);
      expect(RAINS[code].lanes.length).toBeLessThanOrEqual(GLASS.piecesMost);
    }
  });

  it('I12 is not moved by the rows: its pieces are what they were, and the cloud of a row with no `bright` is I12\'s own', () => {
    for (const scale of ['medium', 'small'] as const) {
      const own = iconPieces('I12', SPAN, scale, 'one'), drizzle = iconPieces('I11' as PlateCode, SPAN, scale, 'one'), heavy = iconPieces('I13' as PlateCode, SPAN, scale, 'one');
      expect(new Set(own[1].mesh.piece!).size).toBe(DROPS.lanes.length);
      expect(drizzle[0].milk).toEqual(own[0].milk);
      expect(Array.from(drizzle[0].mesh.positions)).toEqual(Array.from(own[0].mesh.positions));
      // Heavy rain's vapour returns the row's share of the white cloud's light, and nothing else of the cloud differs.
      expect(heavy[0].milk!.bright).toBeCloseTo(own[0].milk!.bright * RAINS.I13.bright!, 9);
      expect({ ...heavy[0].milk!, bright: 0 }).toEqual({ ...own[0].milk!, bright: 0 });
      // Dec 13, 2026: the rows' beads and drops are clear glass as I12's (as the rain rows' smoke they stood near black beside the approved pictures' clear ones, I13's at row size on iPhone too).
      expect([drizzle[1].tint, heavy[1].tint]).toEqual([own[1].tint, own[1].tint]);
      expect(own[1].tint).toBe(null);
    }
  });

  it('a bead is round, as wide as the row says; a heavy drop is thinner at its head than I12\'s', () => {
    const beads = iconPieces('I11' as PlateCode, SPAN, 'medium', 'one')[1].mesh, n = beads.positions.length / 3 / RAINS.I11.lanes.length;
    let wide = 0, tall = 0;
    for (let v = 0; v < n; v++) { wide = Math.max(wide, Math.abs(beads.positions[3 * v])); tall = Math.max(tall, Math.abs(beads.positions[3 * v + 1])); }
    expect(wide).toBeCloseTo(SPAN * RAINS.I11.bead!, 4);
    expect(tall).toBeCloseTo(SPAN * RAINS.I11.bead!, 6);
    for (const lane of RAINS.I13.lanes) expect(lane.head).toBeLessThan(Math.min(...DROPS.lanes.map((own) => own.head)));
  });

  it('every lane\'s loop closes; in the stills\' pose (frame 600) heavy rain\'s five all hang whole, and drizzle\'s first three hang while its last three are on their way down', () => {
    for (const code of CODES) RAINS[code].lanes.forEach((_, lane) => {
      for (const bars of [0, 0.3, 1.1, 1.9]) expect(dropAt(lane, loopAt(bars + MOTION.loopBars), RAINS[code].lanes).fall).toBeCloseTo(dropAt(lane, loopAt(bars), RAINS[code].lanes).fall, 9);
    });
    const at600 = (code: (typeof CODES)[number]) => RAINS[code].lanes.map((_, lane) => dropAt(lane, loopAt(2.5), RAINS[code].lanes));
    expect(at600('I13').every((state) => state.fall === 0 && state.size === 1)).toBe(true);
    expect(at600('I11').slice(0, 3).every((state) => state.fall === 0 && state.size === 1)).toBe(true);
    for (const state of at600('I11').slice(3)) { expect(state.size).toBe(1); expect(state.fall).toBeGreaterThan(0.15); expect(state.fall).toBeLessThan(0.6); }
    // I12's own lanes are read where no row is given.
    DROPS.lanes.forEach((_, lane) => expect(dropAt(lane, 0.3)).toEqual(dropAt(lane, 0.3, DROPS.lanes)));
  });
});
