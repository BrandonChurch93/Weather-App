// The large cloud's lower floor of sky under its body (GLASS.wallUnder): the clear wall's floor (GLASS.wallBehind)
// stood under the body as a band lighter than the sky below it; under the large cloud it is a lower one.
// Held on the shader's and the pipeline's text and on the numbers.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';

describe('the large cloud\'s lower floor under its body', () => {
  it('is lower than the floor all round, and comes in as the face turns down', () => {
    expect(GLASS.wallUnder.floor).toBeGreaterThan(0);
    expect(GLASS.wallUnder.floor).toBeLessThan(GLASS.wallBehind);
    expect(GLASS.wallUnder.facing[0]).toBeGreaterThan(0); // not on the flanks
    expect(GLASS.wallUnder.facing[1]).toBeGreaterThan(GLASS.wallUnder.facing[0]);
    expect(GLASS.wallUnder.facing[1]).toBeLessThanOrEqual(1);
  });

  it('stands after the floor all round in both of the wall\'s readings, and never divides by nothing', () => {
    const src = glassFrag(1, true, 'shell', true, {});
    expect(src).toContain('uniform vec4 uWallUnder;');
    const first = src.indexOf('seen = max(seen, env(V) * uWallBehind);'), second = src.indexOf('wallSeen = max(wallSeen, env(V) * uWallBehind);');
    expect(first).toBeGreaterThan(0); expect(second).toBeGreaterThan(first);
    expect(src.indexOf('seen = mix(seen, max(seenBare, env(V) * uWallUnder.x), uWallUnder.y * clamp(')).toBeGreaterThan(first);
    expect(src.indexOf('wallSeen = mix(wallSeen, max(wallBare, env(V) * uWallUnder.x), uWallUnder.y * clamp(')).toBeGreaterThan(second);
    expect(src.split('max(uWallUnder.w - uWallUnder.z, 1e-6)').length - 1).toBe(2); // all 0 on every other body: a share of 0, not a division by 0
  });

  it('is given to the large cloud\'s wall alone', () => {
    const pipe = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipe.split('uWallUnder').length - 1).toBe(1);
    expect(pipe.indexOf('uWallUnder')).toBeGreaterThan(pipe.indexOf('const cloudWallU = {'));
    expect(pipe.indexOf('uWallUnder')).toBeLessThan(pipe.indexOf('uClearBlue: { value: 0 }'));
    expect(pipe).toContain('new THREE.Vector4(GLASS.wallUnder.floor, 1, GLASS.wallUnder.facing[0], GLASS.wallUnder.facing[1])');
  });
});
