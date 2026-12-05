// D235: the water takes light()'s nearby lights (the suns' balls, written by the family with `setNear`) on its
// surface. The handle and its fall are the sky's (src/world/light); the water's part is one read at the surface,
// on the wave's own face, times one named share. The light here is the test's own: no part's file is read.
import { describe, expect, it } from 'vitest';
import { NEAR } from '../src/world/light/settings';
import { nearUniforms, setNear, type NearLight } from '../src/world/light/bodies';
import { backgroundFrag } from '../src/world/water/shaders';
import { WATER } from '../src/world/water/settings';
import { nearHue } from '../src/world/water/near';
import { readFileSync } from 'node:fs';

const frag = backgroundFrag(9);
const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');

describe("the water under a sun's ball", () => {
  it('reads the nearby light once, at the surface, on the wave\'s own face, by its named shares and the body\'s colour', () => {
    const reads = frag.match(/light\(p, n\)\.nearby/g) ?? [];
    expect(reads).toHaveLength(1);
    expect(frag).toContain('float nearShare = uNearGive.x * mix(uNearGive.y, 1.0, disc);');
    expect(frag).toContain('if(nearShare > 0.0) nearLit = light(p, n).nearby * uNearHue * nearShare;');
    expect(frag).toContain('uniform vec2 uNearGive; uniform vec3 uNearHue;');
    // Under a plate's disc only as the plate's own disc says it: nothing at the rim and beside it, soft inward.
    expect(frag).toContain(`smoothstep(0.0, uPlates[i].z * ${WATER.plateEdge.toFixed(4)}, uPlates[i].z - fromMid)`);
    expect(pipeline).toContain('uNearGive: { value: new THREE.Vector2(WATER.nearGive, WATER.nearBeside) }');
    expect(pipeline).toContain('uNearHue: { value: v3(nearHue(WATER.deep, WATER.nearCross)) }');
  });

  it('gives back a share, never more than falls on it, and no more beside a plate than under it', () => {
    expect(WATER.nearGive).toBeGreaterThan(0);
    expect(WATER.nearGive).toBeLessThanOrEqual(1);
    expect(WATER.nearBeside).toBeGreaterThanOrEqual(0);
    expect(WATER.nearBeside).toBeLessThanOrEqual(1);
    expect(WATER.nearCross).toBeGreaterThanOrEqual(1);
  });

  it('gives the light the colour of the water\'s body: the largest channel whole, red lost first, more at each crossing', () => {
    const once = nearHue(WATER.deep, 1), twice = nearHue(WATER.deep, 2), now = nearHue(WATER.deep, WATER.nearCross);
    expect(Math.max(...once)).toBe(1);
    expect(once[0]).toBeLessThan(once[1]);
    expect(once[1]).toBeLessThan(once[2]);
    twice.forEach((v, k) => expect(v).toBeCloseTo(once[k]! * once[k]!, 12));
    now.forEach((v) => { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1); });
    expect(nearHue([0, 0, 0], 2)).toEqual([1, 1, 1]); // guarded: no colour, no filter
  });

  it('is lit by the same lights as every other material: a light written by setNear is in the uniforms the water holds', () => {
    // The background material spreads the one object of nearUniforms() (`...envU` holds `...nearU`).
    expect(pipeline).toMatch(/const envU = \{[^\n]*\.\.\.nearU/);
    expect(pipeline).toMatch(/const bgMat = mat\(\{\s*[^]*?uniforms: \{ \.\.\.envU,/);
    const u = nearUniforms();
    expect(u.uGlowAt.value.every((v) => v === 0)).toBe(true); // dark until written
    const own: NearLight = { centreM: [0.2, 0.08, -2], radiusM: 0.02, colour: [9, 5, 0.1] };
    setNear(u, [own]);
    expect(u.uGlowAt.value.slice(0, 4)).toEqual([0.2, 0.08, -2, 0.02]);
    expect(u.uGlowCol.value.slice(0, 3)).toEqual([9, 5, 0.1]);
    expect(u.uGlowAt.value.slice(4).every((v) => v === 0)).toBe(true);
    expect(u.uGlowAt.value).toHaveLength(NEAR.count * 4);
    // And the fall the water takes is light()'s own, in the shader's own text: inverse square from the ball's
    // surface, times the cosine, no shadow.
    expect(frag).toContain('uGlowCol[i] * (r * r / max(d * d, 1e-8)) * max(dot(n, safeNormalize(to)), 0.0)');
  });
});
