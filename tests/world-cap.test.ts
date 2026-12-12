// The cap of snow on the large cloud (MOTION 3.9; the row `snow-cap`; src/world/glass/cap.ts). It is a thin closed
// body made from the cloud's own upward faces and drawn through the glass's own dress. Pinned here: where the snow
// lies and how deep, that the body is closed and stands on the cloud, that it is the same for the same seed, and that
// the pipeline draws it as a built part with the glass's passes and no shader or lamp of its own.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { CAP, capDepthM, capMesh } from '../src/world/glass/cap';
import { GLASS } from '../src/world/glass/settings';

const SEED = 20260214, R = 0.1;
const pipeline = readFileSync('src/world/pipeline.ts', 'utf8'), source = readFileSync('src/world/glass/cap.ts', 'utf8');

/** A ball as the cloud's mesh is: three points a face, each point with its normal and its lobe's radius. */
function ball(): { positions: Float32Array; normals: Float32Array; radius: Float32Array } {
  const g = new THREE.IcosahedronGeometry(R, 12);
  const positions = g.getAttribute('position').array as Float32Array, normals = new Float32Array(positions.length);
  for (let i = 0; i < positions.length; i += 3) { const l = Math.hypot(positions[i], positions[i + 1], positions[i + 2]); normals[i] = positions[i] / l; normals[i + 1] = positions[i + 1] / l; normals[i + 2] = positions[i + 2] / l; }
  return { positions, normals, radius: new Float32Array(positions.length / 3).fill(R) };
}

describe('the cap of snow', () => {
  it('lies only where a face looks up, and is as deep as its setting where the face is level', () => {
    expect(capDepthM(CAP.tilt[0])).toBe(0);
    expect(capDepthM(-1)).toBe(0);
    expect(capDepthM(CAP.tilt[1])).toBeCloseTo(CAP.deepM, 12);
    expect(capDepthM(1)).toBeCloseTo(CAP.deepM, 12);
    const mid = capDepthM((CAP.tilt[0] + CAP.tilt[1]) / 2);
    expect(mid).toBeGreaterThan(0); expect(mid).toBeLessThan(CAP.deepM);
  });

  it('stands on the body: no point under the first tilt, none farther out than the depth, none deeper in than its inner face', () => {
    const b = ball(), mesh = capMesh(b.positions, b.normals, b.radius, SEED)!;
    expect(mesh).not.toBeNull();
    let far = 0, near = Infinity, lowest = Infinity;
    for (let i = 0; i < mesh.positions.length; i += 3) {
      const l = Math.hypot(mesh.positions[i], mesh.positions[i + 1], mesh.positions[i + 2]);
      far = Math.max(far, l); near = Math.min(near, l); lowest = Math.min(lowest, mesh.positions[i + 1] / l);
    }
    expect(far).toBeLessThanOrEqual(R + CAP.deepM + 1e-6);
    expect(far).toBeGreaterThan(R + CAP.deepM * CAP.grain * 0.9); // the snow has its depth somewhere
    expect(near).toBeGreaterThanOrEqual(R - CAP.underM - 1e-6);
    // A face with snow on one corner reaches a face's width under the first tilt, no further.
    expect(lowest).toBeGreaterThan(CAP.tilt[0] - 0.1);
  });

  it('is one closed body: every edge of it is walked once each way', () => {
    const b = ball(), mesh = capMesh(b.positions, b.normals, b.radius, SEED)!;
    const key = (i: number) => [0, 1, 2].map((k) => Math.round(mesh.positions[i * 3 + k] * 1e6)).join(',');
    const edges = new Map<string, number>();
    for (let f = 0; f < mesh.indices.length; f += 3) {
      for (let c = 0; c < 3; c++) {
        const a = key(mesh.indices[f + c]), z = key(mesh.indices[f + ((c + 1) % 3)]);
        if (a === z) continue; // a face's edge closed to a point
        edges.set(a + '>' + z, (edges.get(a + '>' + z) ?? 0) + 1);
      }
    }
    let open = 0;
    for (const [edge, count] of edges) { const [a, z] = edge.split('>'); if (edges.get(z + '>' + a) !== count) open++; }
    expect(open).toBe(0);
    expect(mesh.indices.length % 6).toBe(0); // an outer and an inner face for each face of the cloud that holds snow
  });

  it('is the same for the same seed, another for another, and nothing where no face looks up', () => {
    const b = ball();
    const one = capMesh(b.positions, b.normals, b.radius, SEED)!, again = capMesh(b.positions, b.normals, b.radius, SEED)!, other = capMesh(b.positions, b.normals, b.radius, SEED + 1)!;
    expect(Array.from(again.positions)).toEqual(Array.from(one.positions));
    expect(Array.from(other.positions)).not.toEqual(Array.from(one.positions));
    const down = b.normals.map((v, i) => (i % 3 === 1 ? -Math.abs(v) : v));
    expect(capMesh(b.positions, down, b.radius, SEED)).toBeNull();
  });

  it('is drawn by the pipeline as a built part in the glass\'s passes, through the glass\'s own dress', () => {
    expect(pipeline).toContain("'snow-cap': ['mirror', 'glass-back', 'glass'],");
    expect(pipeline).toContain("if (part === 'snow-cap' && pass.objects.length > 0 && sculptureHere) {");
    expect(pipeline).toContain('snowCap.draw({ name: pass.name, camera: c }, capModel);');
    expect(pipeline).toMatch(/snowCap = mesh \? dressGlass\(r, mesh, \{ name: 'snow-cap', body: 'solid', grade: 'light'/);
  });

  // Fault 283 (the lead's order of Dec 8, 2026, 8:46 PM MT): the forming cap stood crisp white and stepped down to the pale cap.
  it('forms by its own numbers, with less light in its vapour than the glass\'s own start gives a small body', () => {
    expect(pipeline).toContain("{ name: 'snow-cap', body: 'solid', grade: 'light', arrival: CAP.arrival, rim: CAP.rim,");
    const start = GLASS.milkFill.gain * GLASS.smallArrival.fill;
    expect(CAP.arrival.fill[0]).toBeLessThan(GLASS.milkFill.zenith * start);
    for (const i of [0, 1, 2]) expect(CAP.arrival.fill[i]).toBeLessThanOrEqual(CAP.fill[i]); // never more than the resting snow's own
    expect(CAP.arrival.sun).toBeLessThan(GLASS.smallArrival.sun);
    expect(CAP.arrival.cover).toBeGreaterThan(0); expect(CAP.arrival.cover).toBeLessThanOrEqual(GLASS.smallArrival.cover);
    // The fill's shares stand as the resting snow's stand to each other, so the vapour is the snow's colour and not another.
    expect(CAP.arrival.fill[1] / CAP.arrival.fill[0]).toBeCloseTo(CAP.fill[1] / CAP.fill[0], 6);
    expect(CAP.arrival.fill[2]).toBe(CAP.fill[2]);
  });

  it('has no shader text, no lamp and no colour of its own (D63: it is lit by light() alone)', () => {
    for (const word of ['gl_FragColor', 'uniform ', 'THREE.', 'emissive', '0x', 'rgb']) expect(source).not.toContain(word);
  });
});
