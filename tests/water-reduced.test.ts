import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { seaCalm } from '../src/world/water/reduced';
import { backgroundFrag, seaTileFrag } from '../src/world/water/shaders';
import { WATER } from '../src/world/water/settings';

const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');

// kit/spec/MOTION.md, 2.2 (the water): "Reduced motion. Swell at half height; rings stay; crowns become low dimples;
// no spray." Law M10: "objects keep only slow ambient motion". Until Dec 11, 2026 the sea had no word for it.
describe('the sea under reduced motion', () => {
  it('has the swell at half height, and the whole swell at full motion', () => {
    expect(WATER.reduced.swell).toBe(0.5); // MOTION 2.2: half height
    expect(seaCalm(true)).toBe(WATER.reduced.swell);
    expect(seaCalm(false)).toBe(1); // times exactly 1: a frame at full motion is drawn as before
  });
  it('scales the long set alone in the tile, so every read of the tile has it', () => {
    const tile = seaTileFrag(8);
    expect(tile.split('uniform float uSeaCalm;').length - 1).toBe(1);
    expect(tile.split('gl_FragColor = vec4(a * uSeaCalm, b)').length - 1).toBe(1); // a: the long set; b, the fine set, is not moved
    expect(tile.split('uSeaCalm').length - 1).toBe(2);
  });
  it('scales what the long set lost at each level by the square, in the sea\'s one read of it', () => {
    const frag = backgroundFrag(10);
    expect(frag.split('uniform float uSeaCalm;').length - 1).toBe(1);
    expect(frag.split('lostAt(uLostA, lodA) * uSeaCalm * uSeaCalm + lostAt(uLostB, lodB)').length - 1).toBe(1);
    expect(frag.split('lostAt(uLostA').length - 1).toBe(1); // no other read of the long set's loss
  });
  it('is handed by the pipeline once a frame from the frame\'s own word, one uniform for the tile and the sea', () => {
    expect(pipeline.split('seaMat.uniforms.uSeaCalm.value = seaCalm(frame.reducedMotion === true);').length - 1).toBe(1);
    expect(pipeline.split('uSeaCalm: { value: 1 }').length - 1).toBe(1); // made once, at 1
    expect(pipeline.split('uSeaCalm: seaMat.uniforms.uSeaCalm').length - 1).toBe(1); // the sea reads the tile's own
    expect(pipeline.split('backgroundFrag(').length - 1).toBe(2); // the sea's program is made twice: the sea, and the Moon screen's blaze in the front pass
    expect(pipeline.split('uniforms: bgMat.uniforms }').length - 1).toBe(1); // the second reads the first's own uniforms, so none is left without this one
  });
});
