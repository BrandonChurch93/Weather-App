import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The weather never stops in the air (kit/spec/MOTION.md 9.3: the last of the old weather lands during beats 1 and
// 2 of a kind change). The rain, its rings and its crowns are drawn while an object of part `rain` is in the frame,
// not while this pipeline's own glass is: a kind whose cloud is another part keeps its rain. The lit pixels through
// a move are measured on the page (lab/glass/layer-move.mjs on the view `layer-weather`).
describe('the rain is drawn while the frame holds a rain object', () => {
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
  const lines = pipeline.split('\n').map((line) => line.trim());

  it('the rain and the water draw by the frame\'s rain object', () => {
    expect(lines).toContain("rainHere = frame.objects.some((object) => object.part === 'rain');");
    expect(lines).toContain("if (part === 'rain' && rainHere) r.render(mirrored ? sRainMirror : sRain, c);");
    expect(lines).toContain("if (part === 'water' && rainHere) r.render(pass.name === 'stamp' ? sRing : sCrown, c);");
  });

  it('only the bow still waits on the sculpture', () => {
    const gated = lines.filter((line) => line.startsWith('if (') && line.includes('sculptureHere'));
    expect(gated).toEqual(["if (part === 'rainbow' && sculptureHere && pass.frame.air.kind === 'rainbow') {"]);
  });
});
