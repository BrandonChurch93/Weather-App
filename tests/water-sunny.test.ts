import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { curtainsRead } from '../src/world/water/curtains';
import { WATER } from '../src/world/water/settings';
import { SUNNY_SEA, seaDeepTimes, seaFallOverTimes } from '../src/world/water/sunny';

const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
const KINDS = Object.keys(JSON.parse(readFileSync('config/showcase.json', 'utf8')).kinds as Record<string, unknown>);

describe('the sea of sunny: the blue, by kind', () => {
  it('is the kind the set names', () => {
    expect(KINDS).toContain(SUNNY_SEA.kind);
  });
  it('gives every other kind the sea\'s own deep colour and fall, and no kind a darker sea', () => {
    for (const kind of [...KINDS, null]) {
      if (kind === SUNNY_SEA.kind) continue;
      expect(seaDeepTimes(kind)).toEqual([1, 1, 1]);
      expect(seaFallOverTimes(kind)).toBe(1);
    }
    for (const times of SUNNY_SEA.deepTimes) expect(times).toBeGreaterThan(1);
    expect(SUNNY_SEA.fallOverTimes).toBeGreaterThan(1);
    expect(seaDeepTimes(SUNNY_SEA.kind)).toEqual(SUNNY_SEA.deepTimes);
    expect(seaFallOverTimes(SUNNY_SEA.kind)).toBe(SUNNY_SEA.fallOverTimes);
  });
  it('is bluer than the sea\'s own: the blue rises most, then the green, then the red', () => {
    const [r, g, b] = SUNNY_SEA.deepTimes;
    expect(b).toBeGreaterThan(g);
    expect(g).toBeGreaterThan(r);
  });
  it('widens the fall of the sky\'s share through the one write of the fall, at any nearness, and leaves the sky\'s height alone', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      for (const close of [0, 0.3, 1]) {
        expect(curtainsRead(SUNNY_SEA.kind, layout, close)).toEqual({ skyLow: WATER.skyLow[layout], fallOver: WATER.steepFall[layout][1] * SUNNY_SEA.fallOverTimes });
      }
    }
  });
  it('sets the deep colour on the sea\'s own uniform, once a frame, from the shared one, which it does not write', () => {
    const line = '{ const times = acrossKinds(frame.air, seaDeepTimes), deep = envU.uDeep.value; (bgMat.uniforms.uDeep.value as THREE.Vector3).set(deep.x * times[0], deep.y * times[1], deep.z * times[2]); }';
    expect(pipeline.split(line).length - 1).toBe(1);
    expect(pipeline.split('bgMat.uniforms.uDeep').length - 1).toBe(1);
    expect(pipeline.split('seaDeepTimes').length - 1).toBe(2); // the import and this line
    // The sea's own object, named after the shared ones in the background material's uniforms, so it is not the sky's and the bodies'.
    const made = pipeline.slice(pipeline.indexOf('uniforms: { ...envU, uMirrorDepth:'));
    expect(made.slice(0, made.indexOf('\n'))).toContain(', uDeep: { value: v3(WATER.deep) }');
    // After the frame's state (which sets the shared colour) and in the frame's own run.
    expect(pipeline.indexOf(line)).toBeGreaterThan(pipeline.indexOf('    state(frame.motionBars,'));
  });
});
