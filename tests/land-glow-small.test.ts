import { describe, expect, it } from 'vitest';
import { Matrix4, PerspectiveCamera } from 'three';
import { framePxPerM, glowOnSmall } from '../src/world/land/reach';
import { MAP_CLOUDS } from '../src/world/land/settings';

/**
 * THE GLOW ON A SMALL FRAME (kit/FAULTS.md row 569; LAB): the light a Map cloud throws on the land is dimmer and softer
 * where the frame holds few CSS pixels to a metre of the stage, whole on a wide one; the field of grains under it keeps a
 * share of its light there, and its wide soft ones at the middle less or none.
 */
describe('the glow on a small frame', () => {
  const SET = { fromPxPerM: 100, fullPxPerM: 200, share: 0.25, to: 0.5, field: 0.75, cores: 0 };

  it('is whole at the full scale and over, and with no scale known', () => {
    expect(glowOnSmall(200, SET)).toEqual({ share: 1, to: 1, field: 1, cores: 1, number: 1, torn: 0, heart: 0, least: 1 });
    expect(glowOnSmall(900, SET)).toEqual({ share: 1, to: 1, field: 1, cores: 1, number: 1, torn: 0, heart: 0, least: 1 });
    expect(glowOnSmall(0, SET)).toEqual({ share: 1, to: 1, field: 1, cores: 1, number: 1, torn: 0, heart: 0, least: 1 });
    expect(glowOnSmall(50, null)).toEqual({ share: 1, to: 1, field: 1, cores: 1, number: 1, torn: 0, heart: 0, least: 1 });
  });

  it('keeps the shares told at the least scale and under, and lies evenly between', () => {
    expect(glowOnSmall(100, SET)).toEqual({ share: 0.25, to: 0.5, field: 0.75, cores: 0, number: 1, torn: 0, heart: 0, least: 1 });
    expect(glowOnSmall(40, SET)).toEqual({ share: 0.25, to: 0.5, field: 0.75, cores: 0, number: 1, torn: 0, heart: 0, least: 1 });
    const half = glowOnSmall(150, SET);
    expect(half.share).toBeCloseTo(0.625, 9);
    expect(half.to).toBeCloseTo(0.75, 9);
    expect(half.field).toBeCloseTo(0.875, 9);
    expect(half.cores).toBeCloseTo(0.5, 9);
    // The share of the grains drawn, where one is set: as the others, evenly from it to the whole.
    expect(glowOnSmall(100, { ...SET, number: 0.2 }).number).toBeCloseTo(0.2, 9);
    expect(glowOnSmall(150, { ...SET, number: 0.2 }).number).toBeCloseTo(0.6, 9);
  });

  it('never brightens a glow: the shares set are under 1 and the full scale over the least', () => {
    const set = MAP_CLOUDS.cloud.glow.small!;
    expect(set.share).toBeGreaterThan(0);
    expect(set.share).toBeLessThan(1);
    expect(set.to).toBeGreaterThan(0);
    expect(set.to).toBeLessThanOrEqual(1);
    expect(set.field).toBeGreaterThan(0);
    // Fewer grains may each carry more of their light (a dust, not a wash); their sum stays under the whole field's.
    expect(set.number ?? 1).toBeGreaterThan(0);
    expect(set.number ?? 1).toBeLessThanOrEqual(1);
    expect(set.field * (set.number ?? 1)).toBeLessThanOrEqual(1);
    // The wide soft ones at the field's middle are the white of the bar: under a tenth of their light on the least frame.
    expect(set.cores).toBeGreaterThanOrEqual(0);
    expect(set.cores).toBeLessThan(0.1);
    expect(set.fullPxPerM).toBeGreaterThan(set.fromPxPerM);
  });

  it('measures the frame in CSS pixels to a metre: twice the frame, twice the number; twice as far, half', () => {
    const camera = new PerspectiveCamera(40, 16 / 9, 0.1, 100);
    camera.position.set(0, 0, 5);
    camera.updateMatrixWorld(true);
    camera.matrixWorldInverse = new Matrix4().copy(camera.matrixWorld).invert();
    camera.updateProjectionMatrix();
    const near = framePxPerM(camera, 0, 0, 0, 1600, 900), wide = framePxPerM(camera, 0, 0, 0, 3200, 1800), far = framePxPerM(camera, 0, 0, -5, 1600, 900);
    // A metre at 5 m under a 40 degree frame 900 pixels tall: 900 over (2 * 5 * tan 20 degrees).
    expect(near).toBeCloseTo(900 / (10 * Math.tan((20 * Math.PI) / 180)), 6);
    expect(wide).toBeCloseTo(2 * near, 6);
    expect(far).toBeCloseTo(near / 2, 6);
    expect(framePxPerM(undefined, 0, 0, 0, 1600, 900)).toBe(0);
    expect(framePxPerM(camera, 0, 0, 9, 1600, 900)).toBe(0);
  });
});
