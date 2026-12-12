import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');

// Dec 11, 2026: under a rain on Desktop the crowns' images, held in the mirror's smaller copies, were read by the
// sea's column as one pale level bar with straight edges where the rain lands. The crowns are drawn into the mirror's
// full size after its copies are built; the column (which reads the copies) holds none of them.
describe('the crowns\' images in the mirror (the pale bar where the rain lands)', () => {
  const frame = pipeline.slice(pipeline.indexOf("call('mirror', rtMirror, true);"));
  it('the mirror pass draws no crown itself: it only asks for them', () => {
    expect(pipeline).toContain("if (part === 'water' && rainHere && pass.name === 'mirror') crownsMirrored = true;");
    expect(pipeline).toContain("if (left && part === 'water' && rainHere && pass.name !== 'stamp' && pass.name !== 'mirror') r.render(left.crown, c);");
  });
  it('the crowns are drawn into the mirror after its smaller copies, the list left with them', () => {
    const copies = frame.indexOf('mirrorCopies();'), crowns = frame.indexOf('if (crownsMirrored) { r.setRenderTarget(rtMirror); r.render(sCrown, camMirror); if (left) r.render(left.crown, camMirror); }');
    expect(copies).toBeGreaterThan(0);
    expect(crowns).toBeGreaterThan(copies);
    expect(frame.indexOf("inPass('behind')")).toBeGreaterThan(crowns);
  });
  it('every frame begins with no crown asked for', () => {
    expect(pipeline).toContain("bowMirrored = false; crownsMirrored = false;\n    call('mirror', rtMirror, true);");
  });
});
