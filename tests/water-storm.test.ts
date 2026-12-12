import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';
import { STORM, STORM_COLOUR_GLSL, STORM_SLOPE_GLSL, seaStorm, seaStormLook, stormBodyShare } from '../src/world/water/storm';
import { exposureOf } from '../src/world/sky/air';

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
    expect(STORM_SLOPE_GLSL).toMatch(/float stormFoam = 0\.0, stormFace = 0\.0, stormSteep = 1\.0;\s*if\(uStorm > 0\.0\)\{/); // restated Dec 11, 2026: one more name on the line (the Map's share, 1 with no storm); was /float stormFoam = 0\.0, stormFace = 0\.0;\s*if\(uStorm > 0\.0\)\{/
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
    expect(pipeline).toContain('const warmDusk = byAlt(warmDuskShare), stormLook = acrossKinds(frame.air, (kind) => seaStormLook(kind, warmDusk));'); // Dec 11, 2026: restated, a warm kind's body falls at dusk (src/world/water/dusk.ts)
    expect(pipeline).toContain('bgMat.uniforms.uStorm.value = stormLook[0];');
  });
});

// DATA, Dec 11, 2026, 6:55 PM MT, a live page with Denver windy after dark: "the Map's sea is a frame-wide zebra of
// pale blue streaks"; "Now's water shows broad white streaks too". The body's light was one fixed light whatever the
// hour, under a night exposure 12 times the day's.
describe('the storm sea after dark', () => {
  it('the body\'s light is whole by day and falls as the exposure rises after dark, never to nothing', () => {
    for (const deg of [STORM.body.fitSunDeg, 12, 20, 45, 71, 89]) expect(stormBodyShare(deg)).toBe(1); // no day frame moves
    let last = 1;
    for (const deg of [5, 0, -3, -6, -12, -18, -40]) { const share = stormBodyShare(deg); expect(share).toBeLessThanOrEqual(last); expect(share).toBeGreaterThan(0); last = share; }
    expect(stormBodyShare(0)).toBeLessThan(1);
    // On the screen (light times exposure) the faces stand dimmer after dark than by day, where they stood 12 times brighter.
    expect(stormBodyShare(-18) * exposureOf(-18)).toBeLessThan(0.5 * exposureOf(STORM.body.fitSunDeg));
    expect(STORM.body.nightFall).toBeGreaterThan(1);
    expect(stormBodyShare(Number.NaN)).toBe(1);
  });
  it('the pipeline scales the body\'s light alone by the sun\'s height, across a change of sky', () => {
    expect(pipeline).toContain('{ const body = byAlt(stormBodyShare); (bgMat.uniforms.uStormLook.value as THREE.Vector4).set(stormLook[1] * body, stormLook[2] * body, stormLook[3] * body, stormLook[4]); }');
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
    for (const c of STORM.foam.white) { expect(c).toBeGreaterThan(0); expect(c).toBeLessThanOrEqual(1); }
  });
});

describe('the storm sea: each storm kind has its own look', () => {
  it('every storm kind has a look, and no other kind has one', () => {
    expect(Object.keys(STORM.looks).sort()).toEqual(Object.keys(STORM.kinds).sort());
    for (const kind of ['hurricane', 'blizzard', 'tornado', 'dust', 'windy']) expect(seaStorm(kind), kind).toBeGreaterThan(0);
  });

  it('hurricane is the whole storm; no other is more', () => {
    expect(seaStormLook('hurricane')).toEqual([1, 0.084, 0.2, 0.34, 1]);
    for (const kind of Object.keys(STORM.kinds).filter((k) => k !== 'hurricane')) expect(seaStorm(kind), kind).toBeLessThanOrEqual(1);
  });

  it('what is handed is the look times the share, and nothing for a kind that is no storm', () => {
    for (const [kind, look] of Object.entries(STORM.looks)) {
      const share = seaStorm(kind);
      const handed = seaStormLook(kind);
      expect(handed[0]).toBe(share);
      look.body.forEach((c, i) => expect(handed[1 + i]).toBeCloseTo(c * share, 12));
      expect(handed[4]).toBeCloseTo(look.foam * share, 12);
    }
    for (const kind of KINDS.filter((k) => !(k in STORM.kinds))) expect(seaStormLook(kind), kind).toEqual([0, 0, 0, 0, 0]);
    expect(seaStormLook(null)).toEqual([0, 0, 0, 0, 0]);
  });

  it('dust has no white on its crests and a body warmer than it is blue', () => {
    expect(STORM.looks.dust.foam).toBe(0);
    expect(STORM.looks.dust.body[0]).toBeGreaterThan(STORM.looks.dust.body[2]);
  });
  it('is calmer under the Map\'s steep camera, by the steep sea\'s own gate, and whole under every level camera', () => {
    // The lead, Dec 11, 2026, 3:03 PM MT: "on the Map under hurricane the storm's sea reads as large light and dark blotches at the Map's scale; a calmer first form there".
    expect(STORM.steep).toBeGreaterThan(0);
    expect(STORM.steep).toBeLessThan(1);
    const sine = (deg: number) => Math.sin((deg * Math.PI) / 180).toFixed(5);
    expect(STORM_SLOPE_GLSL).toContain(`stormSteep = mix(1.0, ${STORM.steep.toFixed(3)}, smoothstep(${sine(WATER.steepCam.fromDeg)}, ${sine(WATER.steepCam.byDeg)}, uCamWorld[2].y));`); // 1 exactly where the gate is shut: no pixel of a level camera moves
    expect(STORM_SLOPE_GLSL).toContain('float stormFoam = 0.0, stormFace = 0.0, stormSteep = 1.0;');
    expect(STORM_SLOPE_GLSL).toContain('float gainT = uStorm * stormSteep * '); // the swell
    expect(STORM_SLOPE_GLSL).toContain('* (uStorm * stormSteep / TILE_GAIN_T) + swT * (gainT / '); // the steeper chop. Restated Dec 12, 2026 (was '+ (slT * turnT)'): the swell's slope now has a name, swT, since from high up it is two reads (STORM.high)
    expect(STORM_SLOPE_GLSL).toContain('stormFoam = uStormLook.a * stormSteep * smoothstep('); // the foam
    expect(STORM_COLOUR_GLSL).toContain('col += uStormLook.rgb * (stormSteep * (1.0 - m.a) * smoothstep('); // the body's light
    expect(STORM_SLOPE_GLSL.split('uStorm').length - 1 - (STORM_SLOPE_GLSL.split('uStormLook').length - 1)).toBe(3); // the gate, the swell, the chop: no bare share is left beside them
  });
});
