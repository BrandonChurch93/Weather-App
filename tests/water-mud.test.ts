import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';
import { STORM, STORM_COLOUR_GLSL, STORM_SLOPE_GLSL, seaStorm, seaStormLook, seaStormMud } from '../src/world/water/storm';

const src = backgroundFrag(WATER.trains);
const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
const KINDS = Object.keys(JSON.parse(readFileSync('config/showcase.json', 'utf8')).kinds as Record<string, unknown>);

// The mud of dust's sea (src/world/water/storm.ts, STORM.mud): a first making of Dec 12, 2026 for the film's shot 16.
describe("the mud of dust's sea: by kind", () => {
  it('is dust alone of the showcase kinds, a kind whose sea is a storm, and nothing with no kind', () => {
    expect(KINDS).toContain('dust');
    for (const kind of KINDS) expect(seaStormMud(kind), kind).toBe(kind === 'dust' ? 1 : 0);
    for (const kind of Object.keys(STORM.mud.kinds)) expect(seaStorm(kind), kind).toBeGreaterThan(0);
    expect(seaStormMud(null)).toBe(0);
    expect(seaStormMud('no such kind')).toBe(0);
  });

  it('leaves what the storm hands as it was: five numbers, dust with no white foam', () => {
    expect(seaStormLook('dust')).toHaveLength(5);
    expect(seaStormLook('dust')[4]).toBe(0);
    expect(seaStormLook('hurricane')).toEqual([1, 0.084, 0.2, 0.34, 1]);
  });

  it('darkens and never lights the face: its share kept is between none and all, over a slope above none', () => {
    expect(STORM.mud.keep).toBeGreaterThan(0);
    expect(STORM.mud.keep).toBeLessThan(1);
    expect(STORM.mud.by).toBeGreaterThan(0);
    expect(STORM.mud.share).toBeGreaterThan(0);
    expect(STORM.mud.share).toBeLessThanOrEqual(1);
    expect(STORM.mud.lift).toBeGreaterThan(0);
    for (const c of STORM.mud.crest) { expect(c).toBeGreaterThan(0); expect(c).toBeLessThanOrEqual(1); }
    // Amber, not white: red over green over blue.
    expect(STORM.mud.crest[0]).toBeGreaterThan(STORM.mud.crest[1]);
    expect(STORM.mud.crest[1]).toBeGreaterThan(STORM.mud.crest[2]);
  });
});

describe("the mud of dust's sea: in the sea's pass", () => {
  it('is read only with a share above none, in the slope and in the colour', () => {
    expect(src).toContain('uniform float uMud;');
    expect(STORM_SLOPE_GLSL).toContain('if(uMud > 0.0) stormCrest = uMud * stormSteep * smoothstep(');
    expect(STORM_COLOUR_GLSL).toContain('if(uStorm > 0.0) if(uMud > 0.0){');
    // Every read of the share stands behind one of those two gates or is the gate itself.
    expect(src.split('uMud').length - 1).toBe(5);
  });

  it('the crest stands on the same line as the foam, and under the same gate before the plates', () => {
    const range = /smoothstep\(([0-9.]+), ([0-9.]+), fallT \+ raggedT\)/g;
    const found = [...STORM_SLOPE_GLSL.matchAll(range)].map((m) => `${m[1]} ${m[2]}`);
    expect(found).toHaveLength(2);
    expect(found[0]).toBe(found[1]);
    expect(STORM_SLOPE_GLSL.split('step(1e-4, uRow.y)').length - 1).toBe(2);
  });

  it('the shade is the share not kept, by the face the body reads, none under a plate', () => {
    expect(STORM_COLOUR_GLSL).toContain(`col *= 1.0 - uMud * stormSteep * (1.0 - m.a) * ${(1 - STORM.mud.keep).toFixed(3)} * smoothstep(0.0, `);
    expect(STORM_COLOUR_GLSL).toContain('stormCrest * (1.0 - under)');
  });

  it('the pipeline declares the share at none and hands it by kind, across a change of kind', () => {
    expect(pipeline).toContain('bgMat.uniforms.uMud = { value: 0 };');
    expect(pipeline).toContain('bgMat.uniforms.uMud.value = acrossKinds(frame.air, (kind) => [seaStormMud(kind)])[0];');
    expect(pipeline.split('uMud').length - 1).toBe(2);
  });
});
