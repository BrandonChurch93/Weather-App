// The slab's mesh (kit/03-METHOD.md part 13): one closed body, its faces counter-clockwise from outside, its normals true
// under a laying that is not an even scale (a turn, a squash north to south, a turn), its heights not squashed.
import { describe, expect, it } from 'vitest';
import { buildLandMesh, landGrid } from '../src/world/land/index';
import { BEVEL, FOOT_UNDER_M, LATTICE, MESH_STEP_TEXELS } from '../src/world/land/settings';
import { CITIES, baked, fields, rectangle, testLay } from './land-shared';

const WALL = 0.07, STEP = 8;
// 3.0 m over the land's 1,540.7 cells, a turn of -8 degrees, a squash of 0.73, a turn of 5 degrees: like the stage's, the test's own.
const lay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
// Each body is built once for the file and read by every case that asks for it (no case writes to one): the test's coarse
// lattice as laid, the same with no squash, and the land's own lattice. Nine builds before, three now (the lead's order of
// Dec 6, 2026, 12:40 PM MT: under 20 s, every case kept).
const once = <T>(make: () => Promise<T>): (() => Promise<T>) => { let made: Promise<T> | null = null; return () => (made ??= make()); };
const coarse = (with_: typeof lay) => once(async () => buildLandMesh(await baked(), rectangle, with_, { cellMetres: fields.grid.cellMetres, wallM: WALL, stepTexels: STEP }));
const build = coarse(lay);
const buildPlain = coarse(testLay(3 / 1540.7, -8, 1, 5, [-1.4, 0.9]));
const buildOwn = once(async () => buildLandMesh(await baked(), rectangle, lay, { cellMetres: fields.grid.cellMetres, wallM: WALL }));

describe('the land: the slab\'s mesh', () => {
  it('is one closed body: every edge is walked once each way', async () => {
    const { mesh } = await build();
    // The top, the bottom and the wall each have vertices of their own at the same points: an edge is named by its two points.
    const at = (i: number) => `${mesh.positions[i * 3]},${mesh.positions[i * 3 + 1]},${mesh.positions[i * 3 + 2]}`;
    const edges = new Map<string, number>();
    for (let t = 0; t < mesh.indices.length; t += 3) for (let k = 0; k < 3; k++) {
      const a = at(mesh.indices[t + k]!), b = at(mesh.indices[t + ((k + 1) % 3)]!);
      edges.set(`${a}|${b}`, (edges.get(`${a}|${b}`) ?? 0) + 1);
    }
    let odd = 0;
    for (const [edge, count] of edges) { const [a, b] = edge.split('|'); if (count !== 1 || edges.get(`${b}|${a}`) !== 1) odd += 1; }
    expect(odd).toBe(0);
  });

  it('faces out: its volume, by its faces\' own order, is more than 0, and each vertex\'s normal looks the way its faces do', async () => {
    const { mesh } = await build();
    const p = mesh.positions, n = mesh.normals;
    let volume = 0, against = 0;
    for (let t = 0; t < mesh.indices.length; t += 3) {
      const [a, b, c] = [mesh.indices[t]! * 3, mesh.indices[t + 1]! * 3, mesh.indices[t + 2]! * 3];
      const ux = p[b]! - p[a]!, uy = p[b + 1]! - p[a + 1]!, uz = p[b + 2]! - p[a + 2]!, vx = p[c]! - p[a]!, vy = p[c + 1]! - p[a + 1]!, vz = p[c + 2]! - p[a + 2]!;
      const fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
      volume += (p[a]! * fx + p[a + 1]! * fy + p[a + 2]! * fz) / 6;
      for (const i of [a, b, c]) if (n[i]! * fx + n[i + 1]! * fy + n[i + 2]! * fz < 0) against += 1;
    }
    expect(volume).toBeGreaterThan(0);
    // On a sharp ridge of the relief, at this test's coarse lattice, a vertex may look a little away from one face beside it: under one corner in a hundred.
    expect(against / mesh.indices.length).toBeLessThan(0.01);
    for (let i = 0; i < n.length; i += 3) expect(Math.hypot(n[i]!, n[i + 1]!, n[i + 2]!)).toBeCloseTo(1, 5);
  });

  it('a normal is true under the uneven laying: it stands square to the top face as laid, to a degree', async () => {
    const land = await build();
    const cos = (gx: number, gy: number, normal: readonly [number, number, number]) => {
      // The face as laid: two short steps on the grid, laid on the stage, their cross.
      const d = (STEP / 2) * (1800 / 2048), at = (x: number, y: number) => { const [sx, sz] = lay(x, y); return [sx, land.topAt(x, y), sz] as const; };
      const e = at(gx + d, gy), s = at(gx, gy + d), w = at(gx - d, gy), b = at(gx, gy - d);
      const u = [e[0] - w[0], e[1] - w[1], e[2] - w[2]], v = [s[0] - b[0], s[1] - b[1], s[2] - b[2]];
      let f = [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!];
      if (f[1]! < 0) f = f.map((x) => -x);
      return (f[0]! * normal[0] + f[1]! * normal[1] + f[2]! * normal[2]) / Math.hypot(f[0]!, f[1]!, f[2]!);
    };
    // The mesh's top vertices nearest a few places of steep ground and of plain.
    const p = land.mesh.positions, n = land.mesh.normals;
    let checked = 0, worst = 1;
    for (const place of [{ latitude: 39.6, longitude: -105.8 }, { latitude: 36.6, longitude: -118.3 }, { latitude: 44.0, longitude: -110.0 }, { latitude: 38.0, longitude: -98.0 }, CITIES.atlanta]) {
      const g = landGrid(fields.grid, place.latitude, place.longitude), [sx, sz] = lay(g.x, g.y);
      let best = -1, least = Infinity;
      for (let i = 0; i < p.length; i += 3) { if (n[i + 1]! <= 0.05) continue; const far = Math.hypot(p[i]! - sx, p[i + 2]! - sz); if (far < least) { least = far; best = i; } }
      // Its own grid position, by walking the laying back on a small square.
      const [ax, az] = lay(g.x + 1, g.y), [bx, bz] = lay(g.x, g.y + 1);
      const m = [ax - sx, bx - sx, az - sz, bz - sz], det = m[0]! * m[3]! - m[1]! * m[2]!;
      const dx = p[best]! - sx, dz = p[best + 2]! - sz;
      const gx = g.x + (m[3]! * dx - m[1]! * dz) / det, gy = g.y + (-m[2]! * dx + m[0]! * dz) / det;
      worst = Math.min(worst, cos(gx, gy, [n[best]!, n[best + 1]!, n[best + 2]!]));
      checked += 1;
    }
    expect(checked).toBe(5);
    expect(worst).toBeGreaterThan(Math.cos((1 * Math.PI) / 180));
  });

  it('heights are not squashed: the same land laid with no squash stands as high at every vertex of the top', async () => {
    const squashed = await build(), plain = await buildPlain();
    expect(plain.mesh.positions.length).toBe(squashed.mesh.positions.length);
    let most = 0;
    for (let i = 1; i < plain.mesh.positions.length; i += 3) most = Math.max(most, Math.abs(plain.mesh.positions[i]! - squashed.mesh.positions[i]!));
    expect(most).toBeLessThan(1e-5);
  });

  it('stands on its foot under the water, and its coast\'s edge is the wall\'s height less the bevel', async () => {
    const land = await build();
    let least = Infinity;
    for (let i = 1; i < land.mesh.positions.length; i += 3) least = Math.min(least, land.mesh.positions[i]!);
    expect(least).toBeCloseTo(-FOOT_UNDER_M, 6);
    const miami = landGrid(fields.grid, 25.9, -80.6);
    expect(land.isLand(miami.x, miami.y)).toBe(true);
    expect(land.topAt(miami.x, miami.y)).toBeGreaterThan(WALL - BEVEL.dropM - 0.001);
    expect(land.topAt(miami.x, miami.y)).toBeLessThan(WALL + 0.002);
  });

  it('is a Large object at its own lattice: 120,000 triangles or fewer (METHOD line 243), the coast finer than inland', async () => {
    const land = await buildOwn();
    expect(land.triangles).toBeLessThanOrEqual(120000);
    expect(land.triangles).toBeGreaterThan(60000);
    expect(land.count.top + land.count.foot + land.count.wall).toBe(land.triangles);
    // The outline is cut at the fine step: its pieces are short, and no piece of the wall is longer than one fine square's diagonal as laid.
    expect(MESH_STEP_TEXELS / LATTICE.innerTimes).toBeLessThanOrEqual(2);
    const p = land.mesh.positions, wall = land.mesh.indices.subarray((land.count.top + land.count.foot) * 3);
    const texelM = 3 / 1540.7 * (1799 / 2048), fineM = (MESH_STEP_TEXELS / LATTICE.innerTimes) * texelM;
    let longest = 0;
    for (let t = 0; t < wall.length; t += 3) for (let k = 0; k < 3; k++) {
      const a = wall[t + k]! * 3, b = wall[t + ((k + 1) % 3)]! * 3;
      longest = Math.max(longest, Math.hypot(p[a]! - p[b]!, p[a + 2]! - p[b + 2]!));
    }
    expect(longest).toBeLessThan(fineM * Math.SQRT2 * 1.001);
  });

  it('its two sides: the front is the top and the wall, the under the foot and the wall, of the same vertices; a frame draws the front once and the under twice', async () => {
    const land = await buildOwn();
    expect(land.front.positions).toBe(land.mesh.positions);
    expect(land.under.positions).toBe(land.mesh.positions);
    expect(land.front.indices.length / 3).toBe(land.count.top + land.count.wall);
    expect(land.under.indices.length / 3).toBe(land.count.foot + land.count.wall);
    // No face of the front looks down and none of the under looks up: the eye over the land sees the front's faces alone.
    const looks = (mesh: typeof land.mesh, t: number): number => {
      const q = mesh.positions, [a, b, c] = [mesh.indices[t]! * 3, mesh.indices[t + 1]! * 3, mesh.indices[t + 2]! * 3];
      return (q[b + 2]! - q[a + 2]!) * (q[c]! - q[a]!) - (q[b]! - q[a]!) * (q[c + 2]! - q[a + 2]!);
    };
    let down = 0, up = 0;
    for (let t = 0; t < land.front.indices.length; t += 3) if (looks(land.front, t) < 0) down += 1;
    for (let t = 0; t < land.under.indices.length; t += 3) if (looks(land.under, t) > 0) up += 1;
    expect(down).toBe(0);
    expect(up).toBe(0);
    // What the land adds to a frame (the glass's three passes): the front once and the under twice. iPhone's Map is held to 300,000
    // a frame (the lead's ruling of 8:53 AM, Dec 6); the frame without the land was 106,334 there (MEASURED, 8:27 AM).
    expect(land.front.indices.length / 3 + 2 * (land.under.indices.length / 3)).toBeLessThanOrEqual(300000 - 106334);
  });

  it('the picture on the top: its matrix carries a laid point back to its texel, its normal is a unit that looks up, a state line is drawn and the sea holds none', async () => {
    const land = await build(), top = land.pictures();
    expect(top.normal.length).toBe(top.width * top.height * 4);
    expect(top.lines.length).toBe(top.width * top.height * 4);
    const m = top.uvOfModel;
    const texel = (place: { latitude: number; longitude: number }) => {
      const g = landGrid(fields.grid, place.latitude, place.longitude), [x, z] = lay(g.x, g.y);
      const u = (m[0]! * x + m[1]! * z + m[2]!) * top.width, v = (m[3]! * x + m[4]! * z + m[5]!) * top.height;
      // The same place by the pictures' own rectangle on the grid.
      expect(u).toBeCloseTo(((g.x - rectangle.west) / (rectangle.east - rectangle.west)) * top.width, 3);
      expect(v).toBeCloseTo(((rectangle.north - g.y) / (rectangle.north - rectangle.south)) * top.height, 3);
      return (Math.floor(v) * top.width + Math.floor(u)) * 4;
    };
    let least = 1, worst = 0;
    for (let i = 0; i < top.normal.length; i += 4 * 97) {
      const x = top.normal[i]! / 127.5 - 1, y = top.normal[i + 1]! / 127.5 - 1, z = top.normal[i + 2]! / 127.5 - 1;
      least = Math.min(least, y); worst = Math.max(worst, Math.abs(Math.hypot(x, y, z) - 1));
    }
    expect(least).toBeGreaterThan(0);
    expect(worst).toBeLessThan(0.02);
    // The plain of Kansas looks straight up to 3 degrees; no line there, and none in the Gulf.
    const plain = texel({ latitude: 38.5, longitude: -98.5 });
    expect(top.normal[plain + 1]! / 127.5 - 1).toBeGreaterThan(Math.cos((3 * Math.PI) / 180));
    expect(top.lines[plain]).toBeLessThan(8);
    expect(top.lines[texel({ latitude: 26, longitude: -90 })]).toBe(0);
    // The line between Colorado and Kansas (102.05 W) is crossed walking east along 38.5 N.
    let most = 0;
    for (let longitude = -102.4; longitude <= -101.7; longitude += 0.01) most = Math.max(most, top.lines[texel({ latitude: 38.5, longitude })]!);
    expect(most).toBeGreaterThan(150);
  });
});
