// The mirror's grid held on the scene (WATER.mirrorGridShare): the gate's touches line asks that a scrolled frame
// move as one rigid whole, and the mirror's smaller copies are blocks of texels fixed to the target. Worked by
// numbers alone, no drawing: where the mirror's horizon is drawn, and how far the water's reads are moved for it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WATER } from '../src/world/water/settings';
import { mirrorGrid } from '../src/world/water/mirrorGrid';

// The capture of tests/motion-touch-live.mjs (704 by 396, the mirror at half size) and the three layouts' frames.
const CASES = [
  { name: 'the touches line', heightPx: 396, restRow: 246, wide: 352, high: 198 },
  { name: 'desktop', heightPx: 1584, restRow: 984, wide: 1408, high: 792 },
  { name: 'ipad', heightPx: 1668, restRow: 942, wide: 1194, high: 834 },
  { name: 'iphone', heightPx: 2556, restRow: 1494, wide: 393, high: 852 },
];
const SCROLLS_PX = [-300, -60, -40, -32, -30, -7.5, -1, 1, 30, 100];
const NEAR = 1e-9;

describe('the mirror grid', () => {
  it('is on: a named share of the mirror\'s height, over none and under the whole', () => {
    expect(WATER.mirrorGridShare).toBeGreaterThan(0);
    expect(WATER.mirrorGridShare).toBeLessThan(1);
  });
  for (const c of CASES) {
    it(`${c.name}: at the rest row the mirror stands at the frame's own place, to the bit`, () => {
      const g = mirrorGrid(c.restRow, c.restRow, c.heightPx, c.wide, c.high);
      expect(g.mirrorRow).toBe(c.restRow);
      expect(g.readUp).toBe(0);
    });
    it(`${c.name}: a scrolled frame's mirror stands a whole number of blocks from the rest row, never lower than the frame's own and less than one block higher`, () => {
      for (const px of SCROLLS_PX) {
        const row = c.restRow + px;
        const g = mirrorGrid(row, c.restRow, c.heightPx, c.wide, c.high);
        const blocks = (g.mirrorRow - c.restRow) / g.blockPx;
        expect(Math.abs(blocks - Math.round(blocks))).toBeLessThan(NEAR);
        expect(g.mirrorRow).toBeLessThanOrEqual(row);
        expect(row - g.mirrorRow).toBeLessThan(g.blockPx);
        expect(g.readUp).toBeCloseTo((row - g.mirrorRow) / c.heightPx, 12);
        // A block is a whole number of the mirror's texels, the texel of the copy the column reads at most.
        const texels = (g.blockPx * c.high) / c.heightPx;
        expect(texels).toBeCloseTo(2 ** g.level, 9);
        expect(2 ** g.level).toBeLessThanOrEqual(WATER.mirrorGridShare * c.high);
      }
    });
    it(`${c.name}: two frames a scroll apart read the same mirror: their mirrors differ by whole blocks`, () => {
      const a = mirrorGrid(c.restRow, c.restRow, c.heightPx, c.wide, c.high);
      const b = mirrorGrid(c.restRow - 30, c.restRow, c.heightPx, c.wide, c.high);
      const blocks = (a.mirrorRow - b.mirrorRow) / a.blockPx;
      expect(Math.abs(blocks - Math.round(blocks))).toBeLessThan(NEAR);
    });
    it(`${c.name}: with a share of 0 it is off: the frame's own place and every copy read`, () => {
      const g = mirrorGrid(c.restRow - 30, c.restRow, c.heightPx, c.wide, c.high, 0);
      expect(g.mirrorRow).toBe(c.restRow - 30);
      expect(g.readUp).toBe(0);
      expect(g.level).toBeCloseTo(Math.log2(Math.max(c.wide, c.high)), 12);
    });
  }
  // The film's size step (tree 31): a change of pane keeps the pipeline, and the row fixed at its making was the
  // first pane's. Drawn alone the mirror stood on the frame's own row; drawn by the move it was snapped against
  // the wrong one, and the sea differed from the horizon down.
  it('the pipeline hands the rest row at the present width, never the row fixed at its making', () => {
    const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
    expect(pipeline).toContain('const mirrorRestRow = (): number => camCfg.horizonY * (width / size.width);');
    expect(pipeline).toContain('const grid = mirrorGrid(row, mirrorRestRow(), height, rtMirror.width, rtMirror.height);');
    expect(pipeline).not.toContain('mirrorGrid(row, horizonY,');
    expect(pipeline).toContain('let width = opts.width, height = opts.height;'); // resize changes it in place
  });
  it('a pane of another size, at rest, has the mirror on its own row: nothing is read moved', () => {
    for (const c of CASES) for (const k of [0.25, 0.3295, 0.5, 0.75, 1.5]) {
      const g = mirrorGrid(c.restRow * k, c.restRow * k, c.heightPx * k, Math.round(c.wide * k), Math.round(c.high * k));
      expect(g.mirrorRow).toBe(c.restRow * k);
      expect(g.readUp).toBe(0);
    }
  });
  it('a row that differs from the rest row by a rounding alone is the rest row', () => {
    const g = mirrorGrid(246 - 1e-10, 246, 396, 352, 198);
    expect(g.mirrorRow).toBe(246);
  });
});
