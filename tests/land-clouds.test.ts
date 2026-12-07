// The Map's glass clouds and storm cells (src/world/land/clouds.ts; kit/spec/MOTION.md 8.2): the world's own cloud by
// import, fitted to the stage's box, in the land's dress.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CLOUD_LOBES } from '../src/world/glass/settings';
import { mapCloudDress, mapCloudMesh } from '../src/world/land/clouds';
import { MAP_CLOUDS } from '../src/world/land/settings';

// The stage's boxes on the Map (src/scenes/map/index.ts): the cloud's and the cell's width and height, metres.
const BOXES = { cloud: [0.6, 0.27], cell: [0.63, 0.2835] } as const;

describe('the Map\'s glass clouds', () => {
  it('a body is as wide and as high as its box, about its own middle, closed in triangles of their own corners, with unit normals', () => {
    for (const [widthM, heightM] of Object.values(BOXES)) {
      for (const detail of Object.values(MAP_CLOUDS.detail)) {
        const mesh = mapCloudMesh(widthM, heightM, detail);
        expect(mesh.sizeM[0] / widthM, `width at ${detail}`).toBeGreaterThan(0.97);
        expect(mesh.sizeM[0] / widthM, `width at ${detail}`).toBeLessThan(1.03);
        expect(mesh.sizeM[1] / heightM, `height at ${detail}`).toBeGreaterThan(0.95);
        expect(mesh.sizeM[1] / heightM, `height at ${detail}`).toBeLessThan(1.05);
        const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
        for (let i = 0; i < mesh.positions.length; i++) { low[i % 3] = Math.min(low[i % 3]!, mesh.positions[i]!); high[i % 3] = Math.max(high[i % 3]!, mesh.positions[i]!); }
        for (let axis = 0; axis < 3; axis++) expect(low[axis]! + high[axis]!, `middle on axis ${axis}`).toBeCloseTo(0, 6);
        expect(mesh.indices.length).toBe(mesh.triangles * 3);
        expect(mesh.positions.length).toBe(mesh.triangles * 9);
        expect(mesh.radius.length).toBe(mesh.triangles * 3);
        for (let i = 0; i < mesh.indices.length; i++) expect(mesh.indices[i]).toBe(i);
        for (let i = 0; i < mesh.normals.length; i += 3) expect(Math.hypot(mesh.normals[i]!, mesh.normals[i + 1]!, mesh.normals[i + 2]!)).toBeCloseTo(1, 3);
      }
    }
  });

  it('a body\'s triangles are the builder\'s by the level: 8,820 at high, 4,500 at medium, 2,420 at low', () => {
    const count = (detail: number) => mapCloudMesh(BOXES.cloud[0], BOXES.cloud[1], detail).triangles;
    expect(count(MAP_CLOUDS.detail.high)).toBe(8820);
    expect(count(MAP_CLOUDS.detail.medium)).toBe(4500);
    expect(count(MAP_CLOUDS.detail.low)).toBe(2420);
  });

  it('the body is the glass\'s own lobes, one soft mass of vapour a lobe, each inside its lobe', () => {
    const mesh = mapCloudMesh(BOXES.cloud[0], BOXES.cloud[1], MAP_CLOUDS.detail.low);
    expect(mesh.lobes.length).toBe(CLOUD_LOBES.length);
    for (const kind of ['cloud', 'cell'] as const) {
      const dress = mapCloudDress(kind, BOXES[kind][0], mesh.lobes, 'high');
      expect(dress.milk!.lobes.length).toBe(CLOUD_LOBES.length);
      dress.milk!.lobes.forEach((mass, i) => {
        const lobe = mesh.lobes[i]!;
        expect(Math.hypot(mass[0], mass[1], mass[2])).toBeLessThanOrEqual(Math.hypot(lobe[0], lobe[1], lobe[2]) + 1e-9);
        expect(mass[3]).toBeLessThanOrEqual(Math.max(lobe[3], BOXES[kind][0] * MAP_CLOUDS[kind].milk.leastShare));
      });
    }
  });

  it('a cell is the same body in a darker dress, holding its own violet light; the cloud holds none', () => {
    const mesh = mapCloudMesh(BOXES.cell[0], BOXES.cell[1], MAP_CLOUDS.detail.low);
    const cloud = mapCloudDress('cloud', BOXES.cell[0], mesh.lobes, 'high'), cell = mapCloudDress('cell', BOXES.cell[0], mesh.lobes, 'high');
    expect(cell.milk!.cover).toBeGreaterThan(cloud.milk!.cover);
    expect(cell.milk!.bright).toBeLessThan(cloud.milk!.bright);
    expect(cell.milk!.sigmaPerM).toBeGreaterThan(cloud.milk!.sigmaPerM);
    expect(cloud.inner).toBeUndefined();
    const [r, g, b] = cell.inner!.own!;
    expect(b).toBeGreaterThan(r);
    expect(r).toBeGreaterThan(g);
  });

  it('the dress is the full grade at high and the light grade under it, a solid body that can form', () => {
    const mesh = mapCloudMesh(BOXES.cloud[0], BOXES.cloud[1], MAP_CLOUDS.detail.low);
    expect(mapCloudDress('cloud', 0.6, mesh.lobes, 'high').grade).toBe('full');
    expect(mapCloudDress('cloud', 0.6, mesh.lobes, 'medium').grade).toBe('light');
    expect(mapCloudDress('cloud', 0.6, mesh.lobes, 'low').grade).toBe('light');
    const dress = mapCloudDress('cell', 0.63, mesh.lobes, 'low');
    expect(dress.body).toBe('solid');
    expect(dress.arrival).toBeDefined();
  });

  it('nothing of the glass is copied: the drawer imports the glass\'s lobes, fit, builder and dress, and holds no shader text', () => {
    const text = readFileSync(new URL('../src/world/land/clouds.ts', import.meta.url), 'utf8');
    expect(text).toMatch(/import \{[^}]*\bdressGlass\b[^}]*\} from '\.\.\/glass\/dress'/);
    expect(text).toMatch(/import \{[^}]*\bCLOUD_LOBES\b[^}]*\} from '\.\.\/glass\/settings'/);
    expect(text).toMatch(/import \{[^}]*\bbuildCloudGeometry\b[^}]*\bfitLobes\b[^}]*\} from '\.\.\/glass\/shape'/);
    expect(text).not.toMatch(/gl_FragColor|gl_Position|void main|ShaderMaterial|precision highp/);
  });
});
