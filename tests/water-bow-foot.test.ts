import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';

// The bow's foot in the sea (D88): one read of the mirror's depth inside a box round the foot, only when the band
// has a foot; everywhere else the water's mirror read is what it was, to the bit.
describe('the bow\'s foot in the water', () => {
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
  const src = backgroundFrag(WATER.trains);

  it('is read only when the band has a foot, and only in its box', () => {
    expect(src).toContain(`if(uBowFoot.w > 0.0 && abs(p.x - uBowFoot.x) < uBowFoot.z * ${WATER.bowFoot.boxBands.toFixed(4)}){`);
    expect(src).toContain('float bowImg = 0.0; vec4 bowM = vec4(0.0);');
    expect(src.split('texture2D(uMirrorDepth, buv + mo)').length - 1).toBe(1); // one read of the depth, at the mirror grid's place
  });

  it('leaves the mirror read as it was where there is no foot', () => {
    expect(src).toContain('* sign(uCamPos.z - uBowFoot.y)) * smoothstep(0.0, '); // never on the sea behind the bow's plane
    expect(src).toContain('m = mix(m, bowM, bowImg);');
    expect(src).toContain('m *= 1.0 - (1.0 - bowImg) * smoothstep(uStand.y + ');
  });

  it('takes the world\'s foot at the moment the sea is drawn, never the frame before\'s', () => {
    expect(pipeline).toContain('const bowFootRead = { get value() { return bowFootAt.set(bowFoot.x, bowFoot.z, bowFoot.widthM, bowFoot.strength); } };');
    expect(pipeline).toContain('uBowFoot: bowFootRead,');
    expect(pipeline).not.toContain('bgMat.uniforms.uBowFoot');
  });

  it('has settings in their ranges', () => {
    const b = WATER.bowFoot;
    expect(b.planeM[0]).toBeGreaterThan(0); expect(b.planeM[1]).toBeGreaterThan(b.planeM[0]);
    expect(b.wideBands[1]).toBeGreaterThan(b.wideBands[0]); expect(b.highBands[1]).toBeGreaterThan(b.highBands[0]);
    expect(b.boxBands).toBeGreaterThanOrEqual(b.wideBands[1]);
    expect(b.frontM).toBeGreaterThan(0);
    expect(b.soft).toBeGreaterThanOrEqual(0); expect(b.soft).toBeLessThanOrEqual(1);
    expect(b.share).toBeGreaterThan(0); expect(b.share).toBeLessThanOrEqual(1);
  });
});
