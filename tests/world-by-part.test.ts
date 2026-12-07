import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Each owner's count of a frame (the lead's order of Dec 7, 2026, 12:24 AM MT): the pipeline's `info()` carries
// `byPart`, the triangles and the draw calls of each drawer's draws, read from the renderer's own counter round
// each draw, so every owner reads its own row with `node lab/glass/owners.mjs`. The text is held here; the numbers
// are read on the live page by that tool (its sum with the frame's own passes is the frame's total).
const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
const tool = readFileSync('lab/glass/owners.mjs', 'utf8');

describe('each owner reads its own triangles and draw calls', () => {
  it('the count is taken round every drawer\'s draw, in the one loop that draws a pass', () => {
    expect(pipeline).toContain('const triangles = r.info.render.triangles, calls = r.info.render.calls;');
    expect(pipeline).toContain("drawnAdd(d.standIn ? 'stand-ins' : d.part ?? 'unnamed', r.info.render.triangles - triangles, r.info.render.calls - calls);");
    expect(pipeline.split('d.drawer.draw(').length - 1).toBe(1); // no draw of a drawer stands outside the count
  });

  it('a frame begins with an empty table, and the readout hands a copy', () => {
    expect(pipeline.split('drawnBy.clear();').length - 1).toBe(1);
    expect(pipeline).toContain('byPart: Object.fromEntries([...drawnBy].map(([name, row]) => [name, { ...row }])),');
  });

  it('the tool reads that readout beside the layout\'s table and names what is left as the frame\'s own passes', () => {
    expect(tool).toContain("'byPart' in o");
    expect(tool).toContain('config.tiers.budgets[read.layout]?.[read.level]');
    expect(tool).toContain('read.triangles - sum[0], read.calls - sum[1]');
  });
});
