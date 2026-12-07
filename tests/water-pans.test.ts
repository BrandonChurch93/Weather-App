import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';
import { PANS, panHash, panList } from '../src/world/water/pans';

// The pans of ice on the water (the part `cold-ice-pans` of the unit `cold`; kit/spec/MOTION.md 3.18 and the lead's
// fault 145 of Dec 6, 2026): drawn by the sea's own pass, with no pass, no target and no body of its own. With no
// sculpture of the kind `cold` in the frame (uPans.z is 0) nothing of them is read, so every other kind's sea is
// what it was, to the bit.
describe('the pans of ice in the sea', () => {
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
  const src = backgroundFrag(WATER.trains);

  it('are read only where the kind is `cold`: both pieces stand behind the uniform\'s own share', () => {
    expect(src).toContain('uniform vec3 uPans;');
    expect(src.split('for(int nOnce = 0; nOnce < 1 && uPans.z > 0.0 && abs(nRel.x) < ').length - 1).toBe(1); // the slope's piece
    expect(src.split('for(int nOnce = 0; nOnce < 1 && uPans.z > 0.0 && pan + panWall + panLine > 0.0; nOnce++){').length - 1).toBe(1); // the colour's piece
    const from = src.indexOf('for(int nOnce = 0; nOnce < 1 && uPans.z > 0.0 && pan + panWall + panLine > 0.0; nOnce++){');
    const piece = src.slice(from, src.indexOf('for(int sOnce = 0; sOnce < 1 && uSlush.w > 0.0; sOnce++){'));
    expect(piece.length).toBeGreaterThan(0);
    expect(piece).not.toContain('uMirror'); expect(piece).not.toContain('uRings');
    expect(piece.split('textureLod(uNoise, ').length - 1).toBe(2); // the lumps and the grain, read where a pan is met
    const held = src.indexOf('sl *= nHeld; slow *= nHeld;');
    expect(held).toBeGreaterThan(0); expect(held).toBeLessThan(from);
    const slope = src.slice(src.indexOf('for(int nOnce = 0; nOnce < 1 && uPans.z > 0.0 && abs(nRel.x) < '), held);
    expect(slope).not.toContain('textureLod('); expect(slope).not.toContain('texture(');
    expect(slope).toContain('for(int nNear = 0; nNear < 1 && dot(q0, q0) <= far * far; nNear++){ // clear of this pan: nothing of it is read');
  });

  it('are laid after the sea\'s colour is whole and before the pads of slush, the plate of ice and the far join', () => {
    const hollow = src.indexOf('col *= 1.0 - min(hollowAt, uHollowMost);');
    const pans = src.indexOf('for(int nOnce = 0; nOnce < 1 && uPans.z > 0.0 && pan + panWall + panLine > 0.0; nOnce++){');
    const pads = src.indexOf('for(int sOnce = 0; sOnce < 1 && uSlush.w > 0.0; sOnce++){');
    const ice = src.indexOf('for(int iOnce = 0; iOnce < 1 && uIcePlate.w > 0.0 && ice + iceWall + iceSea > 0.0; iOnce++){');
    expect(hollow).toBeGreaterThan(0); expect(pans).toBeGreaterThan(hollow); expect(pads).toBeGreaterThan(pans); expect(ice).toBeGreaterThan(pads);
    expect(src.indexOf('for(int nOnce = 0; nOnce < 1 && uPans.z > 0.0 && abs(nRel.x) < ')).toBeLessThan(hollow); // the slopes are held before the sea is shaded
  });

  it('are fed by the pipeline through one uniform and its one set line, in the kind `cold` alone', () => {
    expect(pipeline).toContain('uPans: { value: new THREE.Vector3(0, 0, 0) }');
    expect(pipeline.split('uPans.value.set(').length - 1).toBe(1);
    expect(pipeline.split('uPans').length - 1).toBe(2);
    expect(pipeline).toContain('const crystal = frame.air.kind === \'cold\' ? frame.objects.find((object) => object.part === \'cold-crystal\') : undefined;');
  });

  it('have a list that is the same on every reading, inside the field, with no clock and no random number', () => {
    const a = panList(), b = panList();
    expect(a).toEqual(b); expect(a.length).toBe(PANS.pans);
    for (const [x, z, half, phase] of a) {
      expect(Math.abs(x)).toBeLessThanOrEqual(PANS.acrossM);
      expect(z).toBeLessThanOrEqual(-PANS.behindM[0]); expect(z).toBeGreaterThanOrEqual(-PANS.behindM[1]);
      expect(half).toBeGreaterThanOrEqual(PANS.halfM[0]); expect(half).toBeLessThanOrEqual(PANS.halfM[1]);
      expect(phase).toBeGreaterThanOrEqual(0); expect(phase).toBeLessThanOrEqual(1);
    }
    // No two pans lie on one another at rest (the plain level has no push between them).
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
      expect(Math.hypot(a[i][0] - a[j][0], a[i][1] - a[j][1])).toBeGreaterThan((a[i][2] + a[j][2]) * (1 + PANS.wander) + 2 * PANS.nudgeM);
    }
    expect(panHash(1)).toBe(panHash(1)); expect(panHash(1)).not.toBe(panHash(2));
    const file = readFileSync('src/world/water/pans.ts', 'utf8');
    expect(file).not.toMatch(/Math\.random|Date\.now|performance\.now/);
    expect(src).toContain(`const vec4 PANS_LIST[${PANS.pans}] = vec4[${PANS.pans}](`);
  });

  it('have settings in their ranges', () => {
    const s = PANS;
    expect(Number.isInteger(s.pans)).toBe(true); expect(s.pans).toBeGreaterThan(0); expect(s.pans).toBeLessThanOrEqual(16);
    expect(Number.isInteger(s.turns)).toBe(true); // whole turns in the loop: the ride closes
    expect(s.rockDeg).toBeLessThanOrEqual(1); // MOTION 3.18: the pans turn up to 1 degree and back
    expect(s.halfM[0]).toBeGreaterThan(0); expect(s.halfM[1]).toBeGreaterThan(s.halfM[0]);
    expect(s.behindM[0]).toBeGreaterThan(0); expect(s.behindM[1]).toBeGreaterThan(s.behindM[0]);
    expect(s.wander).toBeLessThan(1); // the outline never closes to nothing
    expect(s.shares[0] + s.shares[1] + s.shares[2]).toBeCloseTo(1, 6);
    for (const share of [s.rigid, s.rim, s.face, s.wall, s.lineDark, s.rimShare, s.bite, s.biteShare, s.wallBite, s.crustThin, s.lumpDeep]) { expect(share).toBeGreaterThan(0); expect(share).toBeLessThanOrEqual(1); }
    expect(s.grain[0]).toBeLessThan(s.grain[1]); expect(s.glintFrom[0]).toBeLessThan(s.glintFrom[1]); expect(s.crustFrom[0]).toBeLessThan(s.crustFrom[1]);
    expect(s.crustWhole[0]).toBeLessThan(s.crustWhole[1]); expect(s.patch[0]).toBeLessThan(s.patch[1]);
    expect(s.patchM).not.toBe(s.grainM); expect(s.patchSlice).not.toBe(s.grainSlice);
    expect(s.thickM).toBeGreaterThan(0); expect(s.thickM).toBeLessThan(s.halfM[0]);
  });
});
