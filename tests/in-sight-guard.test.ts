// A FRAME IN SIGHT THAT MEETS A MATERIAL NEVER ASKED FOR IS TRIED, NOT DRAWN (src/app/main.tsx, `drawLooked`). The
// changes of view are tried once behind the simple picture, for the level in hand then; after "level to high" a frame
// of a move met the sea's image of a solid glass body the level before did not draw and linked it on the page's thread
// with the picture in sight. MEASURED Dec 29, 2026 (software drawing, 390 by 844 at 3): "frame 1 drawn in 32 ms,
// programs 52 to 53" before; with the look, the card was asked ("try 1") and no frame in sight made a program.
// The look is a visitor's alone: a capture's frames are drawn by `drawOne` as ever.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const main = readFileSync(new URL('../src/app/main.tsx', import.meta.url), 'utf8');
const between = (from: string, to: string): string => {
  const a = main.indexOf(from);
  expect(a).toBeGreaterThan(-1);
  const b = main.indexOf(to, a);
  expect(b).toBeGreaterThan(a);
  return main.slice(a, b);
};

describe('the look before a frame in sight is drawn', () => {
  it('is taken only by a visitor whose frames ask first, with the 3D picture in sight, and not by the frame a try hands on', () => {
    expect(main).toContain('const triedNow = visitor && tryDue;');
    expect(main).toContain('if (visitor && fenced && asksFirst && visitorFrameReady && !triedNow) {');
    const draw = between('if (visitor && fenced && asksFirst && visitorFrameReady && !triedNow) {', 'cardHanded += 1;\n      if (visitor && fenced)');
    expect(draw).toContain('if (!drawLooked()) {');
    expect(draw).toContain('} else drawOne();');
  });
  it('hands a frame that met one to the tries, and keeps the picture in sight', () => {
    const draw = between('if (!drawLooked()) {', '} else drawOne();');
    expect(draw).toContain('tryDue = true; tryFrom = wallMs(); tries = 0; triesAsked = 0;');
    expect(draw).toContain('queueTick(); return;');
  });
  it('ends a draw only where the card was asked for a program it did not have', () => {
    const looked = between('const drawLooked = (): boolean => {', '/** The frames to try, the one in hand');
    expect(looked).toContain('if (three.getRenderTarget() !== null) {');
    expect(looked).toContain('askSeen(scene, camera);');
    expect(looked).toContain('if ((three.info.programs?.length ?? 0) > before) { met = fresh; throw TRY_ENDS; }');
    expect(looked).toContain('} finally { three.render = render; }');
    expect(looked).toContain('three.setRenderTarget(into);');
  });
  it('looks without making anything: one read of the card\'s own table for each material a draw would show', () => {
    const look = between('const neverAsked = (scene: Object3D, camera: Camera): Material | null => {', '/** The frames in sight that ended so');
    expect(look).toContain('currentProgram === undefined');
    expect(look).not.toMatch(/compile|getProgram|new /);
  });
  it('writes no clock of its own (the page\'s one clock is the wall\'s)', () => {
    const looked = between('const neverAsked = (scene: Object3D, camera: Camera): Material | null => {', '/** The frames to try, the one in hand');
    expect(looked).not.toMatch(/setTimeout|setInterval|Date\.now|performance\.now/);
  });
});
