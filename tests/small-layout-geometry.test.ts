import { expect, it } from 'vitest';
import { arcTubeMesh, extrude, mirrorMesh, roofTick, taperTube, tube, type Point } from '../src/world/small/geometry';

const curve: readonly Point[] = [
  [-0.8, 0.03], [-0.33, 0.65], [0.2, 0.72], [0.48, 0.11], [0.86, -0.2],
];
const fields = ['positions', 'normals', 'indices', 'radius', 'along'] as const;
type Mesh = ReturnType<typeof extrude>;

function checkMirror(mesh: Mesh) {
  checkBuffers(mesh);
  const original = structuredClone(mesh);
  const reflected = mirrorMesh(mesh);
  expect(mesh).toStrictEqual(original);
  for (const field of ['positions', 'normals'] as const) {
    expect(reflected[field].buffer).not.toBe(mesh[field].buffer);
    expect(reflected[field]).toStrictEqual(original[field].map((v, i) => i % 3 === 0 ? -v : v));
  }
  expect(reflected.indices.buffer).not.toBe(mesh.indices.buffer);
  const winding = original.indices.slice();
  for (let t = 0; t < winding.length; t += 3) {
    winding[t + 1] = original.indices[t + 2];
    winding[t + 2] = original.indices[t + 1];
  }
  expect(reflected.indices).toStrictEqual(winding);
  expect(reflected.radius).toBe(mesh.radius);
  expect(reflected.along).toBe(mesh.along);
  expect(mirrorMesh(reflected)).toStrictEqual(original);
  expect(mesh).toStrictEqual(original);
}

it('mirrors only the X axis and triangle winding of curved strokes and sloped ticks', () => {
  checkMirror(tube(curve, 0.0375, 9));
  checkMirror(taperTube(curve, u => 0.007 + 0.06 * u * (1 - u), 11, 0.62));
  checkMirror(roofTick([-0.32, 0.17], [0.24, 0.82], 0.036, -17));
});

for (const sweep of [1.85, -2.1]) {
  for (const caps of [[false, false], [true, false], [false, true], [true, true]] as const) {
    it('preserves the ring mesh for sweep ' + sweep + ', caps ' + caps.join('/'), () => {
      const arc = arcTubeMesh(0.74, 0.045, 17, 9, 0.51, sweep, caps, 5, caps.every(Boolean) ? 0.41 : undefined);
      checkMirror(arc);
    });
  }
}

function checkBuffers(mesh: Mesh) {
  expect(Object.keys(mesh)).toEqual(fields);
  const vertices = mesh.positions.length / 3;
  expect(vertices).toBeGreaterThan(0);
  expect(mesh.normals.length).toBe(3 * vertices);
  expect(mesh.indices.length).toBeGreaterThan(0);
  expect(mesh.indices.length % 3).toBe(0);
  expect(mesh.indices.every(i => i < vertices)).toBe(true);
  expect(mesh.radius.length).toBe(vertices);
  expect(mesh.along.length).toBe(vertices);
  for (const key of fields) {
    expect(mesh[key]).toBeInstanceOf(key === 'indices' ? Uint32Array : Float32Array);
    expect(mesh[key].every(Number.isFinite)).toBe(true);
  }
  expect(new Set(fields.map(key => mesh[key].buffer)).size).toBe(fields.length);
}

it('allocates independent mesh attributes on each extrusion without changing the outline', () => {
  const outline = curve.map(p => Object.freeze([...p] as const));
  const make = () => extrude(Object.freeze(outline), 0.09, 0.012, 0.8);
  const first = make();
  const second = make();
  checkBuffers(first);
  for (const key of fields) {
    expect(first[key].buffer).not.toBe(second[key].buffer);
    expect(first[key]).toEqual(second[key]);
    const original = first[key][0];
    second[key][0] = 123;
    expect(first[key][0]).toBe(original);
  }
  expect(outline).toEqual(curve);
});
