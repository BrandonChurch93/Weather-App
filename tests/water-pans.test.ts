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
    expect(src.split('if(uPans.z > 0.0 && abs(nRel.x) < ').length - 1).toBe(1); // the slope's piece
    expect(src.split('if(uPans.z > 0.0 && pan + panImage + panLine > 0.0){').length - 1).toBe(1); // the colour's piece
    const from = src.indexOf('if(uPans.z > 0.0 && pan + panImage + panLine > 0.0){');
    const piece = src.slice(from, src.indexOf('if(uSlush.w > 0.0){'));
    expect(piece.length).toBeGreaterThan(0);
    expect(piece).not.toContain('uMirror'); expect(piece).not.toContain('uRings');
    expect(piece.split('textureLod(uNoise, ').length - 1).toBe(2); // the lumps and the grain, read where a pan, its image or its water line is met
    const held = src.indexOf('sl *= nHeld; slow *= nHeld;');
    expect(held).toBeGreaterThan(0); expect(held).toBeLessThan(from);
    const slope = src.slice(src.indexOf('if(uPans.z > 0.0 && abs(nRel.x) < '), held);
    expect(slope).not.toContain('textureLod('); expect(slope).not.toContain('texture(');
    expect(slope).toContain('){ // clear of this pan: nothing of it is read');
    expect(slope).toContain('if(abs(qa) <= far && qt <= far && qt >= -(');
    // The debt of Dec 6, 2026 (the lead: `cold` at 3 % or under): ONE outline a pan, with no arc tangent and no sine.
    expect(slope.split('panReach(').length - 1).toBe(1);
    const reach = src.slice(src.indexOf('float panReach('), src.indexOf('return r;', src.indexOf('float panReach(')));
    expect(reach.length).toBeGreaterThan(0);
    expect(reach).not.toMatch(/atan\(|sin\(|cos\(/);
    expect(src).not.toContain('panWall');
  });

  it('have an edge whose waves are whole doublings of the angle, so no sine is needed', () => {
    expect(PANS.lobes[0]).toBe(2); expect(PANS.lobes[1]).toBe(2 * PANS.lobes[0]); expect(PANS.lobes[2]).toBe(2 * PANS.lobes[1]);
    expect(src).toContain(`const vec2 PANS_EDGE[${PANS.pans * 3}] = vec2[${PANS.pans * 3}](`);
    expect(src).toContain(`const vec2 PANS_RIDE[${PANS.pans}] = vec2[${PANS.pans}](`);
  });

  it('are not of one kind and not evenly spread: one large pan, the rest small', () => {
    const list = panList(); const large = list[PANS.large][2];
    expect(large).toBeCloseTo(PANS.halfM[1], 9);
    for (let i = 0; i < list.length; i++) if (i !== PANS.large) expect(list[i][2]).toBeLessThanOrEqual(PANS.halfM[0] + (PANS.halfM[1] - PANS.halfM[0]) * PANS.smallMost);
    expect(PANS.large).toBeGreaterThanOrEqual(0); expect(PANS.large).toBeLessThan(PANS.pans); expect(Number.isInteger(PANS.large)).toBe(true);
    expect(PANS.smallMost).toBeGreaterThan(0); expect(PANS.smallMost).toBeLessThan(1);
    expect(PANS.stripShare).toBeGreaterThan(0); expect(PANS.stripShare).toBeLessThanOrEqual(1);
  });

  it('are laid after the sea\'s colour is whole and before the pads of slush, the plate of ice and the far join', () => {
    const hollow = src.indexOf('col *= 1.0 - min(hollowAt, uHollowMost);');
    const pans = src.indexOf('if(uPans.z > 0.0 && pan + panImage + panLine > 0.0){');
    const pads = src.indexOf('if(uSlush.w > 0.0){');
    const ice = src.indexOf('if(uIcePlate.w > 0.0 && ice + iceWall + iceSea > 0.0){');
    expect(hollow).toBeGreaterThan(0); expect(pans).toBeGreaterThan(hollow); expect(pads).toBeGreaterThan(pans); expect(ice).toBeGreaterThan(pads);
    expect(src.indexOf('if(uPans.z > 0.0 && abs(nRel.x) < ')).toBeLessThan(hollow); // the slopes are held before the sea is shaded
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
    for (const share of [s.rigid, s.rim, s.face, s.lineDark, s.rimShare, s.bite, s.biteShare, s.crustThin, s.lumpDeep]) { expect(share).toBeGreaterThan(0); expect(share).toBeLessThanOrEqual(1); }
    expect(s.grain[0]).toBeLessThan(s.grain[1]); expect(s.glintFrom[0]).toBeLessThan(s.glintFrom[1]); expect(s.crustFrom[0]).toBeLessThan(s.crustFrom[1]);
    expect(s.crustWhole[0]).toBeLessThan(s.crustWhole[1]); expect(s.patch[0]).toBeLessThan(s.patch[1]);
    expect(s.patchM).not.toBe(s.grainM); expect(s.patchSlice).not.toBe(s.grainSlice);
    expect(s.image).toBeGreaterThan(0); expect(s.imageM).toBeGreaterThan(0); expect(s.imageReach).toBeGreaterThanOrEqual(1);
    expect(s.imageBreak[0]).toBeLessThan(s.imageBreak[1]); expect(s.imageSide[0]).toBeLessThan(s.imageSide[1]); expect(s.imageSide[1]).toBeLessThanOrEqual(1);
    expect(s.bead).toBeGreaterThan(0);
  });
});
