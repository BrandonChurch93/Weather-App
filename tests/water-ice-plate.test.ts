import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';
import { ICE_PLATE, ICE_PLATE_COLOUR_GLSL } from '../src/world/water/ice';

// The plate of ice on the water (the part `ice-plate` of the unit `ice`; the lead's D300 and his word of Dec 6,
// 3:29 PM MT): drawn by the sea's own pass, with no pass, no target and no body of its own. With no plate in the
// frame (uIcePlate.w is 0) nothing of it is read, so every other kind's sea is what it was, to the bit.
describe('the plate of ice in the sea', () => {
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
  const src = backgroundFrag(WATER.trains);

  it('is read only where a plate is: both of its pieces stand behind the plate\'s own share', () => {
    expect(src).toContain('uniform vec4 uIcePlate;');
    expect(src.split('if(uIcePlate.w > 0.0){').length - 1).toBe(1); // the slopes held and the plate's place
    expect(src.split('if(uIcePlate.w > 0.0 && ice + iceWall + iceSea > 0.0){').length - 1).toBe(1); // its colour
    expect(src).toContain('float ice = 0.0; float iceRim = 0.0; float iceWall = 0.0; float iceLine = 0.0; float iceUp = 0.0; float iceSea = 0.0; vec2 iceAt = p.xz; vec2 iceImg = p.xz;');
  });

  it('holds the waves\' slope before the normal is made, and lays its colour before the horizon\'s row and the far join', () => {
    const held = src.indexOf('sl *= iHeld; slow *= iHeld;');
    const normal = src.indexOf('vec3 n = safeNormalize(vec3(-sl.x, 1.0, -sl.y));');
    const colour = src.indexOf('col = mix(col, iceTop, iceCover);');
    expect(held).toBeGreaterThan(0); expect(normal).toBeGreaterThan(held); expect(colour).toBeGreaterThan(normal);
    expect(src.indexOf('// The horizon\'s own row:')).toBeGreaterThan(colour);
  });

  it('reads no target for the plate: the world\'s noise alone, and no clock but the loop\'s whole turns', () => {
    const from = src.indexOf('if(uIcePlate.w > 0.0 && ice + iceWall + iceSea > 0.0){');
    const piece = src.slice(from, src.indexOf('// The horizon\'s own row:'));
    expect(piece).not.toContain('uMirror'); expect(piece).not.toContain('uRings');
    expect(piece.split('textureLod(uNoise, ').length - 1).toBe(3); // the grain at two sizes and the face's patches
    expect(Number.isInteger(ICE_PLATE.rippleTurns)).toBe(true); expect(Number.isInteger(ICE_PLATE.points)).toBe(true);
  });

  it('is fed by the one seam in the pipeline: the part draws nothing of its own, the uniform and its one set line', () => {
    expect(pipeline).toContain('\'ice-plate\': [], // seam (pipeline):');
    expect(pipeline).toContain('uIcePlate: { value: new THREE.Vector4(0, 0, 0, 0) }');
    expect(pipeline.split('uIcePlate.value.set(').length - 1).toBe(1);
    expect(pipeline.split('uIcePlate').length - 1).toBe(2);
  });

  it('has settings in their ranges', () => {
    const i = ICE_PLATE;
    expect(i.wander).toBeGreaterThanOrEqual(0); expect(i.wander).toBeLessThan(0.2);
    expect(i.shares[0] + i.shares[1] + i.shares[2]).toBeCloseTo(1, 6);
    for (const lobe of i.lobes) expect(Number.isInteger(lobe)).toBe(true); // whole turns round the plate: the edge closes on itself
    expect(i.thick).toBeGreaterThan(0); expect(i.thick).toBeLessThan(0.1);
    expect(i.rigid).toBeGreaterThan(0); expect(i.rigid).toBeLessThanOrEqual(1);
    for (const share of [i.face, i.rim, i.wall, i.lineDark, i.image, i.pointFar, i.pointSoft]) { expect(share).toBeGreaterThan(0); expect(share).toBeLessThanOrEqual(1); }
    expect(i.face * i.patch[1]).toBeLessThanOrEqual(1);
    expect(i.wallFoot).toBeLessThan(i.wallLip); expect(i.wallRise[0]).toBeLessThan(i.wallRise[1]);
    expect(i.pointPx[0]).toBeGreaterThan(0); expect(i.pointPx[1]).toBeGreaterThan(i.pointPx[0]);
    expect(i.imageTall).toBeGreaterThanOrEqual(1);
    expect(i.grainM[0]).not.toBe(i.grainM[1]);
    expect(i.hue).toBeGreaterThanOrEqual(0); expect(i.hue).toBeLessThanOrEqual(1);
    expect(i.over).toBeGreaterThanOrEqual(1); // the frost is never darker than the wet face beside it
    expect(i.patchFrom[0]).toBeLessThan(i.patchFrom[1]);
    expect(i.clear).toBeGreaterThan(0); expect(i.clear).toBeLessThanOrEqual(1);
  });
  it('is a pale sheet in any sky: the frost keeps a share of the light\'s colour and is held over the wet face\'s own read, on the top and on the wall', () => {
    expect(ICE_PLATE_COLOUR_GLSL).toMatch(/iceFill = mix\(vec3\(dot\(iceFill, vec3\(0\.2126, 0\.7152, 0\.0722\)\)\), iceFill, /);
    expect(ICE_PLATE_COLOUR_GLSL).toMatch(/vec3 iceLeast = mix\(vec3\(dot\(sky, [^;]*\), sky, [^;]*;/);
    expect(ICE_PLATE_COLOUR_GLSL).toMatch(/vec3 iceBody = max\([^;]*, iceLeast\);/);
    expect(ICE_PLATE_COLOUR_GLSL).toMatch(/vec3 iceSide = max\([^;]*, iceLeast\);/);
    // The clear ice is darkened before the frost is laid over it, and only on the plate.
    expect(ICE_PLATE_COLOUR_GLSL.indexOf('* ice; // clear ice')).toBeLessThan(ICE_PLATE_COLOUR_GLSL.indexOf('col = mix(col, iceTop, iceCover);'));
    expect(ICE_PLATE_COLOUR_GLSL.indexOf('* ice; // clear ice')).toBeGreaterThan(0);
  });
});
