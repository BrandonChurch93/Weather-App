import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';
import { STORM, STORM_COLOUR_GLSL, STORM_SLOPE_GLSL, seaStorm } from '../src/world/water/storm';

const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
const KINDS = Object.keys(JSON.parse(readFileSync('config/showcase.json', 'utf8')).kinds as Record<string, unknown>);

describe('the storm sea: by kind (MOTION 3.20, "a storm sea")', () => {
  it('names kinds the showcase has, and hurricane among them', () => {
    for (const kind of Object.keys(STORM.kinds)) expect(KINDS).toContain(kind);
    expect(seaStorm('hurricane')).toBe(1);
  });

  it('is nothing for every other kind, and for no kind', () => {
    for (const kind of KINDS.filter((k) => !(k in STORM.kinds))) expect(seaStorm(kind), kind).toBe(0);
    expect(seaStorm(null)).toBe(0);
  });

  it('a share is between nothing and the whole', () => {
    for (const share of Object.values(STORM.kinds)) { expect(share).toBeGreaterThan(0); expect(share).toBeLessThanOrEqual(1); }
  });
});

describe('the storm sea: in the sea\'s own pass', () => {
  const src = backgroundFrag(WATER.trains);

  it('has its one uniform and both of its pieces', () => {
    expect(src).toContain('uniform float uStorm;');
    expect(src).toContain(STORM_SLOPE_GLSL);
    expect(src).toContain(STORM_COLOUR_GLSL);
  });

  it('reads nothing where there is no storm: every read of it stands behind the share', () => {
    expect(STORM_SLOPE_GLSL).toMatch(/float stormFoam = 0\.0, stormFace = 0\.0;\s*if\(uStorm > 0\.0\)\{/);
    expect(STORM_SLOPE_GLSL.split('if(uStorm > 0.0){')[0]).not.toContain('texture');
    for (const line of STORM_COLOUR_GLSL.split('\n').filter((l) => l.trim().length > 0 && !l.startsWith('      ') && !l.trim().startsWith('}'))) expect(line).toMatch(/^\s*if\((uStorm|stormFoam) > 0\.0\)/);
  });

  it('the slope is made before the normal, the colour after the hollow and before the horizon\'s row', () => {
    expect(src.indexOf(STORM_SLOPE_GLSL)).toBeLessThan(src.indexOf('vec3 n = safeNormalize(vec3(-sl.x, 1.0, -sl.y));'));
    expect(src.indexOf(STORM_COLOUR_GLSL)).toBeGreaterThan(src.indexOf('uHollowMost'));
    expect(src.indexOf(STORM_COLOUR_GLSL)).toBeLessThan(src.indexOf('float rowShare'));
  });

  it('the body\'s light reads the face without the fine ripple', () => {
    expect(STORM_SLOPE_GLSL).toContain('stormFace = dot(sl, along) - dot(slB, along)');
    expect(STORM_COLOUR_GLSL).toContain('stormFace));');
    expect(STORM_COLOUR_GLSL).not.toContain('dot(sl, along)');
  });

  it('the near calm is none in a storm and whole with none', () => {
    expect(src).toContain('calmAt *= 1.0 - uStorm;');
  });

  it('the pipeline hands the share by kind, across a change of kind', () => {
    expect(pipeline).toContain('uStorm: { value: 0 }');
    expect(pipeline).toContain('bgMat.uniforms.uStorm.value = acrossKinds(frame.air, (kind) => [seaStorm(kind)])[0];');
  });
});

describe('the storm sea: its numbers', () => {
  it('the waves stand steeper, the swell is longer and turned, the foam begins before it is whole', () => {
    expect(STORM.ownTimes[0]).toBeGreaterThan(1);
    expect(STORM.ownTimes[1]).toBeGreaterThanOrEqual(1);
    expect(STORM.swell.timesLonger).toBeGreaterThan(1);
    expect(STORM.swell.gain).toBeGreaterThan(0);
    expect(STORM.swell.turnDeg % 90).not.toBe(0);
    expect(STORM.foam.crest[0]).toBeLessThan(STORM.foam.crest[1]);
    expect(STORM.foam.stepM).toBeGreaterThan(0);
    for (const c of [...STORM.foam.white, ...STORM.body.colour]) { expect(c).toBeGreaterThan(0); expect(c).toBeLessThanOrEqual(1); }
  });
});
