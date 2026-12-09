// The Map's glass clouds and storm cells (src/world/land/clouds.ts; kit/spec/MOTION.md 8.2): the world's own cloud by
// import, fitted to the stage's box, in the land's dress.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CLOUD_LOBES } from '../src/world/glass/settings';
import type { AppConfig } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import { subsolarPoint } from '../src/data/astro';
import { cloudGlows, mapCloudDress, mapCloudMesh } from '../src/world/land/clouds';
import { nightPicture } from '../src/world/land/night';
import { MAP_CLOUDS } from '../src/world/land/settings';
import { readJson } from './helpers';
import { fields, rectangle } from './land-shared';

// The stage's boxes on the Map (src/scenes/map/index.ts): the cloud's and the cell's width and height, metres.
const BOXES = { cloud: [0.6, 0.27], cell: [0.63, 0.2835] } as const;

describe('the Map\'s glass clouds', () => {
  it('a body is as wide as its box, about its own middle, closed in triangles of their own corners, with unit normals; the cloud is as high as the glass heaps its lobes, the cell the setting\'s share of its width', () => {
    for (const kind of ['cloud', 'cell'] as const) {
      const [widthM, heightM] = BOXES[kind];
      for (const detail of [10, MAP_CLOUDS.detail, 20]) {
        const mesh = mapCloudMesh(kind, widthM, heightM, detail);
        expect(mesh.sizeM[0] / widthM, `width at ${detail}`).toBeGreaterThan(0.99);
        expect(mesh.sizeM[0] / widthM, `width at ${detail}`).toBeLessThan(1.03);
        if (MAP_CLOUDS[kind].height === 'own') {
          // The lobes' own: 0.60 as high as wide, whatever the box's height.
          expect(mesh.sizeM[1] / widthM, `height at ${detail}`).toBeGreaterThan(0.58);
          expect(mesh.sizeM[1] / widthM, `height at ${detail}`).toBeLessThan(0.62);
          expect(mapCloudMesh(kind, widthM, heightM * 2, detail).sizeM[1]).toBe(mesh.sizeM[1]);
        } else if (MAP_CLOUDS[kind].height === 'box') {
          expect(mesh.sizeM[1] / heightM, `height at ${detail}`).toBeGreaterThan(0.95);
          expect(mesh.sizeM[1] / heightM, `height at ${detail}`).toBeLessThan(1.05);
        } else {
          // A share of the width by the setting, whatever the box's height: the lobes are squeezed toward it, and where they
          // are joined the body stands a little over it (never a sixth over it). A coarse mesh's corners stand just short of
          // a lobe's very top: never a two hundredth under it.
          const share = MAP_CLOUDS[kind].height as number;
          expect(mesh.sizeM[1] / widthM, `height at ${detail}`).toBeGreaterThan(share * 0.995);
          expect(mesh.sizeM[1] / widthM, `height at ${detail}`).toBeLessThan(share * (1 + 1 / 6));
          expect(mapCloudMesh(kind, widthM, heightM * 2, detail).sizeM[1]).toBe(mesh.sizeM[1]);
        }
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

  it('a cloud is 4,500 triangles and a cell three times that (built in three groups along its width), the same at every level of the device', () => {
    expect(mapCloudMesh('cloud', BOXES.cloud[0], BOXES.cloud[1], MAP_CLOUDS.detail).triangles).toBe(4500);
    expect(MAP_CLOUDS.cell.groups.count).toBe(3);
    expect(mapCloudMesh('cell', BOXES.cell[0], BOXES.cell[1], MAP_CLOUDS.detail).triangles).toBe(4500 * MAP_CLOUDS.cell.groups.count);
  });

  it('the body is the glass\'s own lobes, one soft mass of vapour a lobe, each inside its lobe', () => {
    const mesh = mapCloudMesh('cloud', BOXES.cloud[0], BOXES.cloud[1], MAP_CLOUDS.detail);
    expect(mesh.lobes.length).toBe(CLOUD_LOBES.length);
    for (const kind of ['cloud', 'cell'] as const) {
      const dress = mapCloudDress(kind, BOXES[kind][0], mesh.lobes);
      expect(dress.milk!.lobes.length).toBe(CLOUD_LOBES.length);
      dress.milk!.lobes.forEach((mass, i) => {
        const lobe = mesh.lobes[i]!;
        expect(Math.hypot(mass[0], mass[1], mass[2])).toBeLessThanOrEqual(Math.hypot(lobe[0], lobe[1], lobe[2]) + 1e-9);
        expect(mass[3]).toBeLessThanOrEqual(Math.max(lobe[3], BOXES[kind][0] * MAP_CLOUDS[kind].milk.leastShare));
      });
    }
  });

  it('the cell is heaped of its own lobes (a low row, the near studs, a heap and its top): 25, one soft mass of vapour each, so the cell is drawn by a program of its own', () => {
    expect(MAP_CLOUDS.cloud.lobes).toBeNull();
    expect(MAP_CLOUDS.cell.lobes!.length).toBe(25);
    const cell = mapCloudMesh('cell', BOXES.cell[0], BOXES.cell[1], MAP_CLOUDS.detail);
    expect(cell.lobes.length).toBe(25);
    expect(mapCloudDress('cell', BOXES.cell[0], cell.lobes).milk!.lobes.length).toBe(25);
    expect(mapCloudDress('cloud', BOXES.cloud[0], mapCloudMesh('cloud', BOXES.cloud[0], BOXES.cloud[1], MAP_CLOUDS.detail).lobes).milk!.lobes.length).toBe(CLOUD_LOBES.length);
  });

  it('a cell is the same body in a darker dress, holding its own violet light; the cloud holds none', () => {
    const mesh = mapCloudMesh('cell', BOXES.cell[0], BOXES.cell[1], MAP_CLOUDS.detail);
    const cloud = mapCloudDress('cloud', BOXES.cell[0], mesh.lobes), cell = mapCloudDress('cell', BOXES.cell[0], mesh.lobes);
    expect(cell.milk!.cover).toBeGreaterThan(cloud.milk!.cover);
    expect(cell.milk!.bright).toBeLessThan(cloud.milk!.bright);
    // Its dark side by the masses that only cover and a lit heart on the rest (the lead's ruling of Dec 8, 2026, 8:44 PM MT), no more by a deeper vapour.
    expect(cell.milk!.unlit).toBeGreaterThan(0);
    expect(cell.milk!.unlit).toBeLessThan(cell.milk!.lobes.length);
    expect(cell.milk!.heart).toBeDefined();
    expect(cloud.milk!.tint).toBeUndefined();
    expect(cloud.inner).toBeUndefined();
    const [r, g, b] = cell.inner!.own!;
    expect(b).toBeGreaterThan(r);
    expect(r).toBeGreaterThan(g);
  });

  it('the dress is the full grade, a solid body that can form; the drawer reads no level of the device', () => {
    const mesh = mapCloudMesh('cloud', BOXES.cloud[0], BOXES.cloud[1], MAP_CLOUDS.detail);
    for (const kind of ['cloud', 'cell'] as const) {
      const dress = mapCloudDress(kind, BOXES[kind][0], mesh.lobes);
      expect(dress.grade).toBe('full');
      expect(dress.body).toBe('solid');
      expect(dress.arrival).toBeDefined();
    }
    expect(readFileSync(new URL('../src/world/land/clouds.ts', import.meta.url), 'utf8')).not.toMatch(/format\.tier|'medium'|'low'/);
  });

  it('nothing of the glass is copied: the drawer imports the glass\'s lobes, fit, builder and dress, and holds no shader text', () => {
    const text = readFileSync(new URL('../src/world/land/clouds.ts', import.meta.url), 'utf8');
    expect(text).toMatch(/import \{[^}]*\bdressGlass\b[^}]*\} from '\.\.\/glass\/dress'/);
    expect(text).toMatch(/import \{[^}]*\bCLOUD_LOBES\b[^}]*\} from '\.\.\/glass\/settings'/);
    expect(text).toMatch(/import \{[^}]*\bbuildCloudGeometry\b[^}]*\bfitLobes\b[^}]*\} from '\.\.\/glass\/shape'/);
    expect(text).not.toMatch(/gl_FragColor|gl_Position|void main|ShaderMaterial|precision highp/);
  });

  // A box of the stage's as the land's drawer meets it in a frame.
  const body = (part: string, x: number, z: number, widthM: number, arrival?: WorldObject['arrival']): WorldObject => ({ id: `${part}.0`, part, unit: 'map', at: { position: [x, 0.3, z], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [widthM, widthM * 0.45, widthM * 0.5], values: {}, ...(arrival ? { arrival } : {}) });
  // A pictures' matrix: 3 m by 2 m about the stage's middle onto a picture 160 by 94 texels.
  const UV = [1 / 3, 0, 0.5, 0, 1 / 2, 0.5], SIZE = [160, 94] as const;

  it('each cloud and each cell throws one light on the land under its middle, as far to the near edge and as wide as its settings say; nothing else throws any', () => {
    const glows = cloudGlows([body('map-slab', 0, 0, 3), body('map-clouds', -0.6, 0.2, 0.6), body('rain', 0, 0, 1), body('storm-cells', 0.9, -0.4, 0.63)], UV, SIZE[0], SIZE[1]);
    expect(glows.length).toBe(2);
    expect(glows[0]!.u).toBeCloseTo(((-0.6 + MAP_CLOUDS.cloud.glow.sideShare * 0.6) / 3 + 0.5) * 160, 9);
    expect(glows[0]!.v).toBeCloseTo(((0.2 + MAP_CLOUDS.cloud.glow.nearShare * 0.6) / 2 + 0.5) * 94, 9);
    expect(glows[0]!.radius).toBeCloseTo((MAP_CLOUDS.cloud.glow.radiusShare * 0.6) / (3 / 160), 9);
    expect(glows[0]!.to).toEqual([...MAP_CLOUDS.cloud.glow.to]);
    expect(glows[0]!.share).toBe(MAP_CLOUDS.cloud.glow.share);
    // The cell's lies to the side too (`sideShare`: the picture's light lies by the cell's town, right of its middle).
    expect(glows[1]!.u).toBeCloseTo(((0.9 + MAP_CLOUDS.cell.glow.sideShare * 0.63) / 3 + 0.5) * 160, 9);
    expect(glows[1]!.v).toBeCloseTo(((-0.4 + MAP_CLOUDS.cell.glow.nearShare * 0.63) / 2 + 0.5) * 94, 9);
    expect(glows[1]!.radius).toBeCloseTo((MAP_CLOUDS.cell.glow.radiusShare * 0.63) / (3 / 160), 9);
    // The cloud's is a pale blue (blue over green over red), the cell's violet (blue over red over green).
    expect(glows[0]!.to[2]).toBeGreaterThan(glows[0]!.to[1]);
    expect(glows[0]!.to[1]).toBeGreaterThan(glows[0]!.to[0]);
    expect(glows[1]!.to[2]).toBeGreaterThan(glows[1]!.to[0]);
    expect(glows[1]!.to[0]).toBeGreaterThan(glows[1]!.to[1]);
  });

  it('a body that is not there throws none, and one half there throws half', () => {
    const arrival = (opacity: number, vapour: number): WorldObject['arrival'] => ({ way: 'form', share: 0.5, vapour, glass: 0, opacity, weatherBorn: false });
    expect(cloudGlows([body('map-clouds', 0, 0, 0.6, arrival(0, 1))], UV, SIZE[0], SIZE[1])).toEqual([]);
    expect(cloudGlows([body('map-clouds', 0, 0, 0.6, arrival(1, 0))], UV, SIZE[0], SIZE[1])).toEqual([]);
    const half = cloudGlows([body('map-clouds', 0, 0, 0.6, arrival(1, 1))], UV, SIZE[0], SIZE[1])[0]!;
    expect(half.share).toBeCloseTo(MAP_CLOUDS.cloud.glow.share / 2, 12);
    expect(half.to).toEqual([...MAP_CLOUDS.cloud.glow.to]);
  });

  it('the land\'s picture of its light with a light thrown on it: the same bytes with none, turned toward the light at its middle, the same far from it, never over the most', () => {
    const config = readJson<AppConfig>('config/showcase.json'), under = subsolarPoint(Date.parse(config.showcase.moment));
    const plain = nightPicture(fields.grid, rectangle), lit = nightPicture(fields.grid, rectangle);
    plain.lay(under);
    expect(lit.lay(under, [])).toBe(true);
    expect(Array.from(lit.bytes)).toEqual(Array.from(plain.bytes));
    const glow = { u: 120.5, v: 60.5, radius: 6, to: [1.0, 2.0, 5.0] as const, share: 0.5 };
    expect(lit.lay(under, [glow])).toBe(true);
    expect(lit.lay(under, [glow])).toBe(false); // the same sun and the same lights: the bytes stand
    const at = (60 * lit.width + 120) * 4;
    for (let c = 0; c < 3; c++) {
      const was = (plain.bytes[at + c]! / 255) * plain.most, now = (lit.bytes[at + c]! / 255) * lit.most;
      expect(now).toBeCloseTo(Math.min(lit.most, was + (glow.to[c]! - was) * glow.share), 1);
      expect(lit.bytes[at + c]!).toBeLessThanOrEqual(255);
    }
    expect(lit.bytes[at + 3]).toBe(plain.bytes[at + 3]); // the lines' light is the place's own
    let moved = 0;
    for (let v = 0; v < lit.height; v++) for (let u = 0; u < lit.width; u++) {
      const i = (v * lit.width + u) * 4, far = Math.hypot(u + 0.5 - glow.u, v + 0.5 - glow.v);
      const differs = lit.bytes[i] !== plain.bytes[i] || lit.bytes[i + 1] !== plain.bytes[i + 1] || lit.bytes[i + 2] !== plain.bytes[i + 2];
      if (differs) { moved += 1; expect(far).toBeLessThanOrEqual(3 * glow.radius); }
    }
    expect(moved).toBeGreaterThan(50);
    // The light taken away again: the place's own light, to the byte.
    expect(lit.lay(under)).toBe(true);
    expect(Array.from(lit.bytes)).toEqual(Array.from(plain.bytes));
  });
});
