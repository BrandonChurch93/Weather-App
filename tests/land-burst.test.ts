// THE BURST UNDER A CELL (src/world/land/burst.ts; kit/spec/MOTION.md 8.2: a storm cell's "light shows on the slab under
// it"; approved 09: a burst of fine violet points on the land by the cell's town, white at its middle). The specks are
// the towns' own kind, drawn by the towns' own drawer; here: which specks, where the burst lies, and that the land's top
// is read at a point of the stage as the mesh was laid.
import { type BufferAttribute, BufferGeometry, Matrix3, type Mesh, type Scene, Texture, type WebGLRenderer } from 'three';
import { describe, expect, it, vi } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { burstLook, burstPlace, burstSpecks, drawBurst, type BurstGround } from '../src/world/land/burst';
import { buildLandMesh, landGrid } from '../src/world/land/index';
import { MAP_CLOUDS, TOWNS } from '../src/world/land/settings';
import { drawTowns, type TownsDrawn } from '../src/world/land/towns';
import { baked, CITIES, fields, rectangle, testLay } from './land-shared';

const B = MAP_CLOUDS.cell.burst;

describe('the burst under a cell', () => {
  it('holds the setting\'s specks within its reach and the wide soft ones at its middle, the same every time, and is as large as the cell is wide', () => {
    const width = 0.63, one = burstSpecks(width), again = burstSpecks(width), twice = burstSpecks(width * 2);
    const count = B.specks + B.cores.length;
    expect(one.specks.length).toBe(count * 5);
    expect([...again.specks]).toEqual([...one.specks]);
    expect(one.towns).toEqual([0]);
    expect(one.townOf.length).toBe(count);
    let far = 0, inner = 0;
    for (let i = 0; i < B.specks; i++) {
      const x = one.specks[i * 5]!, y = one.specks[i * 5 + 1]!, z = one.specks[i * 5 + 2]!, half = one.specks[i * 5 + 3]!, share = one.specks[i * 5 + 4]!;
      const r = Math.hypot(x, z / B.deepShare);
      far = Math.max(far, r);
      if (r < (B.reachShare * width) / 2) inner += 1;
      expect(y).toBe(0);
      expect(half).toBeGreaterThanOrEqual(B.sizeM[0] - 1e-7);
      expect(half).toBeLessThanOrEqual(B.sizeM[1] + 1e-7);
      expect(share).toBeGreaterThan(0);
      expect(share).toBeLessThanOrEqual(1);
      // Twice as wide a cell: every speck twice as far, no larger itself.
      expect(twice.specks[i * 5]!).toBeCloseTo(x * 2, 6);
      expect(twice.specks[i * 5 + 3]!).toBeCloseTo(half, 9);
    }
    expect(far).toBeLessThanOrEqual(B.reachShare * width * (1 + 1e-6));
    expect(far).toBeGreaterThan(B.reachShare * width * 0.9);
    // Thick at the middle: more than half the specks within half the reach (a quarter of the area).
    expect(inner).toBeGreaterThan(B.specks / 2);
    B.cores.forEach((core, i) => {
      const at = (B.specks + i) * 5;
      expect([one.specks[at], one.specks[at + 1], one.specks[at + 2]]).toEqual([0, 0, 0]);
      expect(one.specks[at + 3]!).toBeCloseTo(core[0] * width, 6);
      expect(one.specks[at + 4]!).toBeCloseTo(core[1], 6);
    });
  });

  it('is drawn with the towns\' own numbers in the cell\'s light, lit by day as by night', () => {
    const look = burstLook();
    expect(look.light).toEqual(B.light);
    expect(look.gain).toBe(B.gain);
    // The towns' light comes on with the night (`lit`: from where to where of the place's light); the burst's is on at every light.
    expect(look.lit[0]).toBeGreaterThan(1);
    expect(look.lit[1]).toBeGreaterThan(1);
    expect(look.turns).toEqual(TOWNS.turns);
  });

  it('lies by the cell, the setting\'s shares of its width to the side and toward the eye', () => {
    const cell = { box: [0.5, 0.2, 0.3], at: { position: [0.9, 0.3, -0.4], scale: [1.2, 1, 1] } } as unknown as WorldObject;
    const place = burstPlace(cell);
    expect(place.widthM).toBeCloseTo(0.6, 12);
    expect(place.x).toBeCloseTo(0.9 + B.sideShare * 0.6, 12);
    expect(place.z).toBeCloseTo(-0.4 + B.nearShare * 0.6, 12);
  });

  it('on a ground lies about the ground\'s middle, each speck on the top at its own point and none where there is no land', () => {
    const width = 0.63, flat = burstSpecks(width);
    // A ground that slopes, with no land on its far side (x over the middle's by a tenth of the reach).
    const edge = 2 + 0.1 * B.reachShare * width;
    const on = burstSpecks(width, B, { x: 2, z: -1, top: (x, z) => (x > edge ? null : 0.07 + 0.01 * x - 0.02 * z) });
    let kept = 0;
    for (let i = 0; i < flat.specks.length / 5; i++) {
      const dx = flat.specks[i * 5]!, dz = flat.specks[i * 5 + 2]!;
      // The test's own sum in the numbers the specks are held in (32 bits), as the ground was asked.
      if (2 + dx > edge) continue;
      const at = kept * 5;
      expect(on.specks[at]!).toBeCloseTo(2 + dx, 5);
      expect(on.specks[at + 2]!).toBeCloseTo(-1 + dz, 5);
      expect(on.specks[at + 1]!).toBeCloseTo(0.07 + 0.01 * (2 + dx) - 0.02 * (-1 + dz) + B.liftM, 5);
      expect(on.specks[at + 3]).toBe(flat.specks[i * 5 + 3]);
      expect(on.specks[at + 4]).toBe(flat.specks[i * 5 + 4]);
      kept += 1;
    }
    expect(on.specks.length).toBe(kept * 5);
    expect(on.townOf.length).toBe(kept);
    expect(kept).toBeGreaterThan(B.specks / 2);
    expect(kept).toBeLessThan(B.specks);
    // No land at all: no speck, and the wide soft ones gone with them.
    expect(burstSpecks(width, B, { x: 0, z: 0, top: () => null }).specks.length).toBe(0);
  });

  it('a burst laid again holds the numbers a new one made at that place holds, in the buffers it was made with', () => {
    const width = 0.63, room = B.specks + B.cores.length;
    // A ground that slopes, with no land past x = 2.05: a burst about (2, -1) loses specks, one about (0.4, 0.3) none.
    const ground = (x: number, z: number): BurstGround => ({ x, z, top: (bx, bz) => (bx > 2.05 ? null : 0.07 + 0.01 * bx - 0.02 * bz) });
    const bodies = vi.spyOn(BufferGeometry.prototype, 'setIndex');
    const light = new Texture(), uv = new Matrix3();
    const whole = drawBurst(null, width, light, uv, ground(0.4, 0.3)), part = drawBurst(null, width, light, uv, ground(2, -1)), moved = drawBurst(null, width, light, uv, ground(0.4, 0.3));
    const [wholeBody, partBody, movedBody] = bodies.mock.contexts as BufferGeometry[];
    const numbers = (body: BufferGeometry, name: string, count: number): number[] => [...(body.getAttribute(name).array as Float32Array).subarray(0, count * 12)];
    const same = (body: BufferGeometry, drawn: TownsDrawn, as: BufferGeometry, asDrawn: TownsDrawn): void => {
      expect(drawn.specks).toBe(asDrawn.specks);
      expect(drawn.triangles).toBe(asDrawn.triangles);
      expect(body.drawRange.count).toBe(as.drawRange.count);
      expect(body.drawRange.count).toBe(drawn.specks * 6);
      for (const name of ['position', 'speck']) expect(numbers(body, name, drawn.specks)).toEqual(numbers(as, name, drawn.specks));
    };
    expect(whole.specks).toBe(room);
    expect(part.specks).toBeGreaterThan(B.specks / 2);
    expect(part.specks).toBeLessThan(B.specks);
    // Every body holds room for the whole burst, however few of its specks lie on land.
    for (const body of [wholeBody!, partBody!, movedBody!]) expect(body.getAttribute('position').count).toBe(room * 4);
    const held = ['position', 'corner', 'speck'].map((name) => movedBody!.getAttribute(name) as BufferAttribute), versions = held.map((one) => one.version);
    // Moved to where land is missing: the specks a new burst there has, and no more drawn than lie on land.
    moved.fill(burstSpecks(width, B, ground(2, -1)));
    same(movedBody!, moved, partBody!, part);
    // And back: the whole burst again, none of the specks left out before missing.
    moved.fill(burstSpecks(width, B, ground(0.4, 0.3)));
    same(movedBody!, moved, wholeBody!, whole);
    // The buffers are the ones it was made with: the two that changed are marked to be sent again, the corners' not; no body was made.
    ['position', 'corner', 'speck'].forEach((name, i) => expect(movedBody!.getAttribute(name)).toBe(held[i]));
    expect(held.map((one, i) => one.version - versions[i]!)).toEqual([2, 0, 2]);
    expect(bodies.mock.calls.length).toBe(3);
    bodies.mockRestore();
  });

  it('a burst with no speck on land is still handed to the card behind the cover, whole, once; one with no room is not', () => {
    const width = 0.63, room = B.specks + B.cores.length;
    // A card that writes down what it is asked to draw: no GL is needed to see the body handed over.
    const drawn: Mesh[] = [];
    const card = { getRenderTarget: () => null, setRenderTarget: () => undefined, render: (scene: Scene) => { drawn.push(scene.children[0] as Mesh); } } as unknown as WebGLRenderer;
    const sea = drawBurst(card, width, new Texture(), new Matrix3(), { x: 0, z: 0, top: () => null });
    expect(sea.specks).toBe(0);
    expect(sea.warm()).toBe(true);
    expect(drawn.length).toBe(1);
    // The body handed over holds the whole burst's room in each buffer and draws none of it yet.
    expect(drawn[0]!.geometry.getAttribute('position').count).toBe(room * 4);
    expect(drawn[0]!.geometry.getIndex()!.count).toBe(room * 6);
    expect(drawn[0]!.geometry.drawRange.count).toBe(0);
    expect(sea.warm()).toBe(false);
    expect(drawn.length).toBe(1);
    // The towns' own body with no speck has no room: nothing is handed over.
    expect(drawTowns(card, { towns: [], specks: new Float32Array(0), townOf: new Uint16Array(0) }, new Texture(), new Matrix3()).warm()).toBe(false);
    expect(drawn.length).toBe(1);
  });

  it('the land\'s top at a point of the body is the top at the grid\'s point laid there', async () => {
    const lay = testLay(3 / 1799, 4, 0.82, -7, [0.2, -0.1]);
    const land = buildLandMesh(await baked(), rectangle, lay, { cellMetres: fields.grid.cellMetres, wallM: 0.07 });
    let worst = 0;
    for (const city of Object.values(CITIES)) {
      const g = landGrid(fields.grid, city.latitude, city.longitude), at = lay(g.x, g.y);
      worst = Math.max(worst, Math.abs(land.topOver(at[0], at[1]) - land.topAt(g.x, g.y)));
    }
    expect(worst).toBeLessThan(1e-9);
    // Denver's top stands over Atlanta's (the Rockies' foot against the Piedmont).
    const d = landGrid(fields.grid, CITIES.denver.latitude, CITIES.denver.longitude), a = landGrid(fields.grid, CITIES.atlanta.latitude, CITIES.atlanta.longitude);
    expect(land.topOver(...lay(d.x, d.y))).toBeGreaterThan(land.topOver(...lay(a.x, a.y)));
    // On the land at both; no land in the Gulf south of Mobile (28 N, 88 W).
    expect(land.landOver(...lay(d.x, d.y))).toBe(true);
    expect(land.landOver(...lay(a.x, a.y))).toBe(true);
    const gulf = landGrid(fields.grid, 28, -88);
    expect(land.landOver(...lay(gulf.x, gulf.y))).toBe(false);
  });
});
