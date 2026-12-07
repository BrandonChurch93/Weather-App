import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';
import { SLUSH, slushHash, slushPads } from '../src/world/water/slush';

// The pads of slush on the water (the part `snow-slush` of the unit `snow`; kit/spec/MOTION.md 3.9 and the lead's
// word of Dec 6, 2026, 4:52 PM MT): drawn by the sea's own pass, with no pass, no target and no body of its own.
// With no fall of snow in the frame (uSlush.w is 0) nothing of them is read, so every other kind's sea is what it
// was, to the bit.
describe('the pads of slush in the sea', () => {
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
  const src = backgroundFrag(WATER.trains);

  it('are read only where the fall of snow is: the whole piece stands behind the fall\'s own share', () => {
    expect(src).toContain('uniform vec4 uSlush;');
    expect(src.split('if(uSlush.w > 0.0){').length - 1).toBe(1);
    const from = src.indexOf('if(uSlush.w > 0.0){');
    const piece = src.slice(from, src.indexOf('// The plate of ice (./ice.ts): its own pale colour'));
    expect(piece.length).toBeGreaterThan(0);
    expect(piece).not.toContain('uMirror'); expect(piece).not.toContain('uRings');
    expect(piece.split('slushMeet(').length - 1).toBe(2); // a pad and its image
    expect(piece.split('textureLod(uNoise, ').length - 1).toBe(2); // the grain, read once where a pad is met, and the break of its image, read once where an image is
  });

  it('are laid after the sea\'s colour is whole and before the plate of ice, the horizon\'s row and the far join', () => {
    const hollow = src.indexOf('col *= 1.0 - min(hollowAt, uHollowMost);');
    const pads = src.indexOf('if(uSlush.w > 0.0){');
    const ice = src.indexOf('if(uIcePlate.w > 0.0 && ice + iceWall + iceSea > 0.0){');
    expect(hollow).toBeGreaterThan(0); expect(pads).toBeGreaterThan(hollow); expect(ice).toBeGreaterThan(pads);
    expect(src.indexOf('// The horizon\'s own row:')).toBeGreaterThan(ice);
  });

  it('are fed by the pipeline through one uniform and its one set line, in the kind `snow` alone', () => {
    expect(pipeline).toContain('uSlush: { value: new THREE.Vector4(0, 0, 0, 0) }');
    expect(pipeline.split('uSlush.value.set(').length - 1).toBe(1);
    expect(pipeline.split('uSlush').length - 1).toBe(2);
    expect(pipeline).toContain('const fall = frame.air.kind === \'snow\' ? frame.objects.find((object) => object.part === \'snow\') : undefined;');
  });

  it('have a list that is the same on every reading, inside the field, with no clock and no random number', () => {
    const a = slushPads(), b = slushPads();
    expect(a).toEqual(b); expect(a.length).toBe(SLUSH.pads);
    for (const [x, z, half, phase] of a) {
      expect(Math.abs(x)).toBeLessThanOrEqual(SLUSH.across);
      expect(z).toBeGreaterThanOrEqual(-SLUSH.depth[0]); expect(z).toBeLessThanOrEqual(SLUSH.depth[1]);
      expect(half).toBeGreaterThanOrEqual(SLUSH.halfM[0]); expect(half).toBeLessThanOrEqual(SLUSH.halfM[1]);
      expect(phase).toBeGreaterThanOrEqual(0); expect(phase).toBeLessThanOrEqual(1);
    }
    expect(new Set(a.map((pad) => pad[2])).size).toBe(SLUSH.pads); // no two pads of one size
    expect(slushHash(1)).toBe(slushHash(1)); expect(slushHash(1)).not.toBe(slushHash(2));
    const file = readFileSync('src/world/water/slush.ts', 'utf8');
    expect(file).not.toMatch(/Math\.random|Date\.now|performance\.now/);
    expect(src).toContain(`const vec4 SLUSH_PADS[${SLUSH.pads}] = vec4[${SLUSH.pads}](`);
  });

  it('have settings in their ranges', () => {
    const s = SLUSH;
    expect(Number.isInteger(s.pads)).toBe(true); expect(s.pads).toBeGreaterThan(0); expect(s.pads).toBeLessThanOrEqual(32);
    expect(Number.isInteger(s.turns)).toBe(true); // whole turns in the loop: the ride closes
    expect(s.halfM[0]).toBeGreaterThan(0); expect(s.halfM[1]).toBeGreaterThan(s.halfM[0]);
    expect(s.tall[0]).toBeGreaterThan(s.bobM); // a pad never sinks whole under the water
    expect((s.lump + s.lumpFine) / 2).toBeLessThan(1); // the outline never closes to nothing (the noise is 0 to 1 about its half)
    for (const share of [s.pale, s.shade, s.lineDark, s.image, s.deep, s.imageDeep]) { expect(share).toBeGreaterThan(0); expect(share).toBeLessThanOrEqual(1); }
    expect(s.grain[0]).toBeLessThan(s.grain[1]); expect(s.glintFrom[0]).toBeLessThan(s.glintFrom[1]); expect(s.shadeRise[0]).toBeLessThan(s.shadeRise[1]);
    expect(s.imageTall).toBeGreaterThanOrEqual(1);
    expect(s.luma[0] + s.luma[1] + s.luma[2]).toBeCloseTo(1, 6);
    expect(s.lumpM).not.toBe(s.lumpFineM);
    expect(s.imageBreak[0]).toBeLessThan(s.imageBreak[1]); expect(s.imageM).toBeGreaterThan(0);
  });
});
