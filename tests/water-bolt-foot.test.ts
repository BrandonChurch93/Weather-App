import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';

// The bolt's image in the sea (the lead's rulings of Dec 6, 1:26 and 2:20 PM MT; D88: no copy of the bolt, one more
// read of the mirror). Read tight in a box round the strike's foot and only while a strike is lit: a frame with no
// strike reads nothing and the water's mirror read is what it was, to the bit.
describe('the bolt\'s image in the water', () => {
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
  const src = backgroundFrag(WATER.trains);

  it('is read only while a strike is lit, once, and only in its box round the foot; the image stands before the foot alone', () => {
    expect(src).toContain('float boltImg = 0.0; float boltBlock = 0.0; vec4 boltM = vec4(0.0);');
    expect(src.split('if(uBoltFoot.w > 0.0)').length - 1).toBe(2); // the read and its use: both skipped whole with no strike
    // Fault 298, the slab: the box and the column's block hold on both sides of the foot; the image alone stands before it.
    expect(src).toContain(`if(bfOff < bfReach * ${WATER.boltFoot.boxReach.toFixed(4)}){`);
    expect(src).toContain(`* ${WATER.boltFoot.share.toFixed(4)} * step(bfAlong, bfFar);`);
    expect(src.split('bfAlong < bfFar').length - 1).toBe(0);
    expect(src.split('boltM = texture2D(uMirror, ').length - 1).toBe(1);
  });

  it('takes only the mirror\'s brightest light, and lays it over the column before the bow\'s foot', () => {
    expect(src).toContain(`boltImg = smoothstep(${WATER.boltFoot.key[0].toFixed(4)}, ${WATER.boltFoot.key[1].toFixed(4)}, max(boltM.r, max(boltM.g, boltM.b)))`);
    const use = src.indexOf('if(uBoltFoot.w > 0.0) m = mix(m * (1.0 - ');
    expect(use).toBeGreaterThan(0);
    expect(src.indexOf('m = mix(m, bowM, bowImg);')).toBeGreaterThan(use);
  });

  it('is fed by the one seam in the pipeline: the uniform and its one set line from the world\'s strikeFoot', () => {
    expect(pipeline).toContain('uBoltFoot: { value: new THREE.Vector4(0, 0, 0, 0) },');
    expect(pipeline.split('uBoltFoot.value.set(').length - 1).toBe(1); // one set line
    expect(pipeline.split('uBoltFoot').length - 1).toBe(4); // the sea's entry, the set line, and the crowns' shared entry (the same uniform)
    expect(pipeline).toContain('const at = bolt.lit ? strikeFoot(flashes, flashBody) : null; bgMat.uniforms.uBoltFoot.value.set(');
  });

  it('has settings in their ranges', () => {
    const b = WATER.boltFoot;
    expect(b.wideReach[0]).toBeGreaterThan(0); expect(b.wideReach[1]).toBeGreaterThan(b.wideReach[0]);
    expect(b.boxReach).toBeGreaterThan(b.wideReach[1]);
    expect(b.widen).toBeGreaterThanOrEqual(1);
    expect(b.key[0]).toBeGreaterThan(0); expect(b.key[1]).toBeGreaterThan(b.key[0]);
    expect(b.soft).toBeGreaterThanOrEqual(0); expect(b.soft).toBeLessThanOrEqual(1);
    expect(b.share).toBeGreaterThan(0); expect(b.share).toBeLessThanOrEqual(1);
    expect(b.pushGain).toBeGreaterThan(0);
    expect(b.blockDim).toBeGreaterThanOrEqual(0); expect(b.blockDim).toBeLessThanOrEqual(1);
  });
});
