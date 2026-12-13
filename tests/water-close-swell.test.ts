import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { STORM, STORM_SLOPE_GLSL, seaStorm, stormCloseLonger, stormCloseSwell } from '../src/world/water/storm';

const KINDS = Object.keys(JSON.parse(readFileSync('config/showcase.json', 'utf8')).kinds as Record<string, unknown>);
const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
const shaders = readFileSync('src/world/water/shaders.ts', 'utf8');

// The storm swell with the camera close, by kind (src/world/water/storm.ts, closeLonger and closeLongerBy): a first
// making of Dec 12, 2026 for the film's shots 16 (dust) and 18 (tornado).
describe("a storm's swell with the camera close: the kind's own times", () => {
  it('a kind with none of its own reads the one of all storms', () => {
    expect(stormCloseLonger(null)).toBe(STORM.closeLonger);
    for (const kind of ['hurricane', 'blizzard', 'windy', 'sunny', 'rain']) expect(stormCloseLonger(kind), kind).toBe(STORM.closeLonger);
  });

  it('the kinds named are storms of the showcase, each shorter than the one of all storms and not nothing', () => {
    expect(Object.keys(STORM.closeLongerBy).sort()).toEqual(['dust', 'tornado']);
    for (const [kind, times] of Object.entries(STORM.closeLongerBy)) {
      expect(KINDS, kind).toContain(kind);
      expect(seaStorm(kind), kind).toBeGreaterThan(0);
      expect(times, kind).toBeGreaterThan(0.25);
      expect(times, kind).toBeLessThan(STORM.closeLonger);
      expect(stormCloseLonger(kind)).toBe(times);
    }
    // Tornado's picture has the finer chop of the two.
    expect(stormCloseLonger('tornado')).toBeLessThan(stormCloseLonger('dust'));
  });

  it('the slope stands steeper with the camera close for the kinds named alone', () => {
    expect(stormCloseSwell(null)).toEqual([STORM.closeLonger, 1]);
    for (const kind of ['hurricane', 'blizzard', 'windy', 'dust', 'sunny']) expect(stormCloseSwell(kind), kind).toEqual([stormCloseLonger(kind), 1]);
    for (const [kind, times] of Object.entries(STORM.closeSteepBy)) {
      expect(seaStorm(kind), kind).toBeGreaterThan(0);
      expect(times, kind).toBeGreaterThan(1);
      expect(times, kind).toBeLessThanOrEqual(4);
      expect(stormCloseSwell(kind)).toEqual([stormCloseLonger(kind), times]);
    }
  });

  it('the slope reads the times from the frame, turned in by the nearness: 1 with the camera at rest', () => {
    expect(STORM_SLOPE_GLSL.split('uSwellClose').length - 1).toBe(2);
    expect(STORM_SLOPE_GLSL).toContain('float closeT = mix(1.0, uSwellClose.x, smoothstep(');
    expect(STORM_SLOPE_GLSL).toContain('float closeSteepT = mix(1.0, uSwellClose.y, smoothstep(');
    expect(STORM_SLOPE_GLSL.split('closeSteepT').length - 1).toBe(2); // made once, read once: on the swell's slope alone, not on the foam's reading
    expect(STORM_SLOPE_GLSL).toContain(' + swT * (gainT / float(FOOTA) / TILE_GAIN_T * closeSteepT);');
  });

  it('the sea declares it once, and the pipeline makes it once and sets it once a frame, across a move of kinds', () => {
    expect(shaders.split('uniform vec2 uSwellClose;').length - 1).toBe(1);
    expect(pipeline.split('bgMat.uniforms.uSwellClose = { value: new THREE.Vector2(...stormCloseSwell(null)) };').length - 1).toBe(1);
    expect(pipeline.split('(bgMat.uniforms.uSwellClose.value as THREE.Vector2).fromArray(acrossKinds(frame.air, (kind) => stormCloseSwell(kind)));').length - 1).toBe(1);
    expect(pipeline.split('uSwellClose').length - 1).toBe(2);
  });
});
