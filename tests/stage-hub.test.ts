// Pressure's hub (src/world/stage/hub.ts): the second form's make, held by its numbers and by the mesh itself.
import { describe, expect, it } from 'vitest';
import { HUB, hubBody } from '../src/world/stage/hub';

const BOX = [0.2, 0.2, 0.02] as const;
/** The first form's triangles (ribs 8, four points a rib, both faces ribbed, 64 faces round): the second form is not heavier. */
const FIRST_FORM_TRIANGLES = 9984;

describe("Pressure's hub", () => {
  const mesh = hubBody(BOX);
  const points = mesh.positions.length / 3;
  it('is one indexed body, no heavier than the first form, every index a point of it and every normal of length one', () => {
    expect(mesh.indices.length % 3).toBe(0);
    expect(mesh.indices.length / 3).toBe(9504);
    expect(mesh.indices.length / 3).toBeLessThanOrEqual(FIRST_FORM_TRIANGLES);
    for (const index of mesh.indices) expect(index).toBeLessThan(points);
    for (let v = 0; v < mesh.normals.length; v += 3) expect(Math.hypot(mesh.normals[v], mesh.normals[v + 1], mesh.normals[v + 2])).toBeCloseTo(1, 3);
  });
  it('carries 13 rings on the face toward the eye, six points a rib, and none on its back past the boss', () => {
    expect(HUB.ribs).toBe(13);
    expect(HUB.ribSteps).toBeGreaterThanOrEqual(6);
    const half = BOX[2] / 2, flat = BOX[1] / 2 - BOX[2] * HUB.edgeShare, boss = flat * HUB.boss.radius;
    // The box is as wide as it is high, so the disc is not turned about the upright: z is its axis, toward the eye.
    let front = 0, back = -Infinity;
    for (let v = 0; v < mesh.positions.length; v += 3) {
      const r = Math.hypot(mesh.positions[v], mesh.positions[v + 1]), z = mesh.positions[v + 2];
      if (r <= boss * 1.001 || r >= flat * 0.999) continue;
      if (z > 0) front = Math.max(front, z - half); else back = Math.max(back, -half - z);
    }
    expect(front).toBeCloseTo(BOX[2] * HUB.ribDeep, 6);
    expect(back).toBeLessThanOrEqual(1e-9);
  });
  it('a rib is deep enough that its bright line is a band, not a hair (dots at 0.3 and under, MEASURED by cells)', () => {
    expect(HUB.ribDeep).toBeGreaterThanOrEqual(0.5);
  });
  it('wears one line colour on the side toward the sun and on the side turned from it', () => {
    expect([...HUB.dress.rimFar.rgb]).toEqual([...HUB.dress.rimTint]);
    expect(HUB.dress.rimFar.share).toBe(1);
  });
});
