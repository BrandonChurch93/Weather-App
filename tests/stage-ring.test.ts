// THE INSTRUMENT RING of Wind and Pressure as glass (the lead's ruling of Dec 7, 2026, about 9:54 PM MT, row 1; approved 04
// and 06). Held here: the part has a built drawer and a built row; the stage hands ONE box on both screens and the three
// sizes; the body is one mesh of nine closed bodies that look outward, a hoop as tall and as wide as the box with a point out
// and a point in at each quarter; and it is drawn by the marks' own drawer, made once for the page, in the pillars' dress.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { WebGLRenderer } from 'three';
import { describe, expect, it, vi } from 'vitest';

const dressed: { mesh: { positions: Float32Array; indices: Uint32Array }; options: Record<string, unknown>; draws: number; at: number[] }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    // A dress that writes down what it was made of and how often it was drawn: no GL is needed to read the makes.
    dressGlass: (_renderer: unknown, mesh: { positions: Float32Array; indices: Uint32Array }, options: Record<string, unknown>) => {
      const one = { mesh, options, draws: 0, at: [] as number[] };
      dressed.push(one);
      // The place it was last drawn at: the model's own translation.
      return { draw: (_pass: unknown, model?: { elements: ArrayLike<number> }) => { one.draws += 1; if (model) one.at = Array.from(model.elements).slice(12, 15); return true; }, inner() {}, rimTimes() {}, arrival() {}, warmBuffers: () => false, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { cameraConfig, screenRest } from '../src/scenes/camera';
import { seenBy } from '../src/scenes/closeup';
import { ringAsideM } from '../src/scenes/instruments';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { builtParts, type PartContext, type PartDrawer, type PartPass } from '../src/world';
import { GLASS_PASSES, type GlassMesh } from '../src/world/glass/dress';
import { registerStageParts, rodDress } from '../src/world/stage';
import { ringBody, taperMesh, triangles } from '../src/world/stage/geometry';
import { TICK_LIGHTS } from '../src/world/small/settings';
import { RING, ROD } from '../src/world/stage/settings';

const config = loadConfig();
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const ROUTES = ['/wind', '/pressure'] as const;
const renderer = { getRenderTarget: () => null, getDrawingBufferSize: (size: { set(x: number, y: number): void }) => size.set(1, 1), render() {} } as unknown as WebGLRenderer;

function staged(route: string, layout: (typeof LAYOUTS)[number]) {
  const address = parseAddress(`${route}?mode=capture`, config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null };
  return stageFrame({ address, format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
}
const ringOf = (route: string, layout: (typeof LAYOUTS)[number]) => staged(route, layout).objects.filter((object) => object.part === 'instrument-ring');

/** Every edge shared by two triangles, once each way; every face and vertex normal outward. Answers the volume. */
function closedOutward(mesh: GlassMesh): number {
  const P = mesh.positions, N = mesh.normals, I = mesh.indices;
  const edges = new Map<string, number>();
  let volume = 0;
  for (let t = 0; t < I.length; t += 3) {
    for (const [a, b] of [[I[t], I[t + 1]], [I[t + 1], I[t + 2]], [I[t + 2], I[t]]]) edges.set(`${a}>${b}`, (edges.get(`${a}>${b}`) ?? 0) + 1);
    const [a, b, c] = [I[t], I[t + 1], I[t + 2]].map((v) => [P[3 * v], P[3 * v + 1], P[3 * v + 2]]);
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const face = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    volume += (a[0] * face[0] + a[1] * face[1] + a[2] * face[2]) / 6;
    for (const v of [I[t], I[t + 1], I[t + 2]]) expect(face[0] * N[3 * v] + face[1] * N[3 * v + 1] + face[2] * N[3 * v + 2]).toBeGreaterThan(0);
  }
  for (const [edge, count] of edges) {
    const [a, b] = edge.split('>');
    expect(count, edge).toBe(1);
    expect(edges.get(`${b}>${a}`), edge).toBe(1);
  }
  return volume;
}

describe('the instrument ring: its part', () => {
  it('has a built drawer, and its row says built and names the drawer\'s file', () => {
    const rows = (JSON.parse(readFileSync(join(__dirname, '..', 'parts/PARTS.json'), 'utf8')) as { parts: { name: string; state: string; file: string }[] }).parts;
    const row = rows.find((one) => one.name === 'instrument-ring');
    expect(builtParts()).toContain('instrument-ring');
    expect(row?.state).toBe('built');
    expect(row?.file).toBe('src/world/stage/index.ts');
  });

  it('is ONE object with ONE box on both screens and the three sizes: the config\'s row, the ring without its points', () => {
    const row = cameraConfig(config).heroes.instrumentRing;
    for (const layout of LAYOUTS) for (const route of ROUTES) {
      const rings = ringOf(route, layout);
      expect(rings.length, `${route} ${layout}`).toBe(1);
      expect(rings[0].box.slice(0, 2), `${route} ${layout}`).toEqual([row.widthM, row.heightM]);
      expect(rings[0].box, `${route} ${layout}`).toEqual(ringOf('/wind', 'desktop')[0].box);
    }
  });
});

describe('the instrument ring: its body', () => {
  const [ring] = ringOf('/wind', 'desktop'), [wide, high] = ring.box, mesh = ringBody(ring.box);
  const tubeM = (high * RING.tubeShare) / 2, hoop = RING.sides * RING.tubeSides, long = high * RING.point.lengthShare;

  it('the settings are these: a tube 0.055 of the height across, 96 faces round and 16 round the tube, and the points\' shares', () => {
    // LAB (row 491): the ring's `dress` is a new word beside the body's; it is held whole by the LAB test under the drawer's.
    const { dress: _dress, ...body } = RING;
    expect(body).toEqual({ tubeShare: 0.055, sides: 96, tubeSides: 16, point: { lengthShare: 0.065, radiusShare: [0.025, 0.013], sides: 12, seatShare: 0.5 } });
  });

  it('is nine closed bodies in one list that look outward: the hoop and eight cones, counted', () => {
    const cone = triangles(taperMesh(high * RING.point.radiusShare[0], long, 0, RING.point.sides));
    expect(triangles(mesh)).toBe(2 * hoop + 8 * cone);
    expect(mesh.positions.length / 3).toBe((mesh.radius as Float32Array).length);
    expect(closedOutward(mesh)).toBeGreaterThan(0);
  });

  it('the hoop is as tall as the box and as wide as the box, turned about its upright; its tube is told to the glass by its own radius', () => {
    const P = mesh.positions, radius = mesh.radius as Float32Array;
    let top = 0, side = 0, deep = 0;
    for (let v = 0; v < hoop; v += 1) {
      top = Math.max(top, Math.abs(P[3 * v + 1])); side = Math.max(side, Math.abs(P[3 * v])); deep = Math.max(deep, Math.abs(P[3 * v + 2]));
      expect(radius[v]).toBeCloseTo(tubeM, 6);
    }
    expect(top).toBeCloseTo(high / 2, 6);
    // Turned, the round tube stands a little past the box's side: by its radius times the share the turn took off the width.
    expect(side).toBeGreaterThanOrEqual(wide / 2 - 1e-6);
    expect(side).toBeLessThanOrEqual(wide / 2 + tubeM * (1 - wide / high) + 1e-6);
    // The turn is the one that makes a circle of the height as wide as the box: its depth is what the width lost.
    expect(deep).toBeCloseTo((high / 2 - tubeM) * Math.sqrt(1 - (wide / high) ** 2) + tubeM, 3);
  });

  it('is turned with its right side nearer the eye and its left side farther, as approved 04 and 06 have it', () => {
    const P = mesh.positions;
    let right = 0, left = 0;
    for (let v = 0; v < hoop; v += 1) { if (P[3 * v] > P[3 * right]) right = v; if (P[3 * v] < P[3 * left]) left = v; }
    // The eye stands on +z and looks along -z (src/scenes/camera.ts): nearer is the greater z. Half of what the turn gives is asked.
    const turned = (high / 2 - tubeM) * Math.sqrt(1 - (wide / high) ** 2);
    expect(P[3 * right + 2]).toBeGreaterThan(turned / 2);
    expect(P[3 * left + 2]).toBeLessThan(-turned / 2);
  });

  it('a point stands out of the hoop and one into it at each quarter: the outer ones past the box, by their length less their seat', () => {
    const P = mesh.positions, radius = mesh.radius as Float32Array;
    let top = -Infinity, foot = Infinity;
    for (let v = hoop; v < radius.length; v += 1) { top = Math.max(top, P[3 * v + 1]); foot = Math.min(foot, P[3 * v + 1]); }
    const reach = high / 2 + long - tubeM * (1 - RING.point.seatShare);
    expect(top).toBeCloseTo(reach, 6);
    expect(foot).toBeCloseTo(-reach, 6);
    // Each point is told to the glass by its own foot's radius: the outer ones fatter than the inner.
    const told = new Set(Array.from(radius.slice(hoop), (r) => Math.round(r * 1e6)));
    expect([...told].sort((a, b) => a - b)).toEqual(RING.point.radiusShare.map((share) => Math.round(Math.fround(high * share) * 1e6)).sort((a, b) => a - b));
  });
});

describe('the instrument ring: its drawer', () => {
  const makers = new Map<string, (context: PartContext) => PartDrawer>();
  registerStageParts((part, make) => makers.set(part, make));
  const drawAll = (drawer: PartDrawer, frame: ReturnType<typeof staged>) => {
    const objects = frame.objects.filter((object) => object.part === 'instrument-ring');
    for (const name of GLASS_PASSES) drawer.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
  };

  it('is the marks\' drawer handed the ring\'s mesh and the pillars\' dress: made once for the page and drawn once a pass', () => {
    dressed.length = 0;
    const drawer = makers.get('instrument-ring')!({ renderer, config, seed: 1 } as unknown as PartContext);
    const frame = staged('/wind', 'desktop'), [ring] = frame.objects.filter((object) => object.part === 'instrument-ring');
    drawAll(drawer, frame);
    drawAll(drawer, staged('/pressure', 'iphone'));
    expect(dressed.length).toBe(1);
    const [one] = dressed, body = ringBody(ring.box);
    expect(one.mesh.indices.length).toBe(body.indices.length);
    expect(Array.from(one.mesh.positions.slice(0, 30))).toEqual(Array.from(body.positions.slice(0, 30)));
    // The dress: the rod's own words by the tube's radius, the pillars' words over them, and the forming's reach of the whole.
    const { arrival, ...words } = one.options as { arrival: { radiusM: number } };
    // LAB (row 491): the ring's own words stand over the pillars'; until this cell the line read `...ROD.domed` alone.
    expect(words).toEqual({ ...rodDress((ring.box[1] * RING.tubeShare) / 2), ...ROD.domed, ...RING.dress, arrival: undefined });
    expect(arrival.radiusM).toBeCloseTo(ring.box[1] / 2 + ring.box[1] * RING.point.lengthShare - ((ring.box[1] * RING.tubeShare) / 2) * (1 - RING.point.seatShare), 6);
    expect(one.draws).toBe(2 * GLASS_PASSES.length);
    expect(drawer.info?.()).toEqual({ stage: 'marks', rods: 1, triangles: triangles(body), draws: GLASS_PASSES.length });
  });

  // LAB ONLY, NOT PASSED (kit/FAULTS.md row 491, the dark band low at both sides of the ring): the ring's words are its own
  // and the pillars' stay as they stood; the hub and the wind's figure keep the pillars' dress.
  it('LAB: wears a short reach, a tube\'s inner line and a sunward rim of its own, and moves no word of the pillars\'', () => {
    expect(RING.dress).toEqual({
      reachM: 0.05, rim: 5, rimThin: 1.9, blur: 0.08, rimTint: [1.35, 1.2, 1.25], rimFar: { rgb: [1.35, 1.2, 1.25], share: 1 },
      tube: { inShare: 0.35, amount: 1.6, wideShare: 0.1 }, rimFacing: { share: 0.5, floor: 0.5 }, rimLit: 0.6,
    });
    expect(RING.dress.rimFar.rgb).toEqual(RING.dress.rimTint);
    expect(RING.dress.reachM).toBeLessThan(ROD.domed.reachM);
    expect(ROD.domed).toEqual({ reachM: 0.3, rim: 3, rimThin: 3, rimTint: [1.6, 1.15, 0.8], rimFar: { rgb: [1.6, 1.15, 0.8], share: 1 } });
    const source = readFileSync(join(__dirname, '..', 'src', 'world', 'stage', 'index.ts'), 'utf8');
    expect(source.split('...RING.dress').length - 1).toBe(1);
    expect(source).toContain("...rodDress(hubs[0].box[2] / 2), ...ROD.domed, inner: { own: HUB_RINGS.rgb } }");
  });

  // THE BODY ASIDE OF ITS BOX (the lead's ruling of Dec 7, 2026, 10:47 PM MT; src/scenes/instruments.ts, `ringAsideM`): turned, the
  // near half of the hoop is seen wider than the far half, so a body on the box's middle shows its outline aside of the box.
  it('stands aside of its box\'s middle by the stage\'s value, to the west, so that its outline as seen stands on the box', () => {
    for (const layout of LAYOUTS) for (const route of ROUTES) {
      const at = `${route} ${layout}`, frame = staged(route, layout), [ring] = frame.objects.filter((object) => object.part === 'instrument-ring');
      const [wide, high] = ring.box, aside = ring.values.asideM as number;
      const distanceM = screenRest(config, route.slice(1), layout).distanceM;
      expect(aside, at).toBe(ringAsideM(wide, high, distanceM));
      expect(aside, at).toBeCloseTo((-(wide / 2) * (high / 2) * Math.sqrt(1 - (wide / high) ** 2)) / distanceM, 12);
      expect(aside, at).toBeLessThan(0);
      // The drawer stands the body there: the box's own middle, east by the value.
      dressed.length = 0;
      const drawer = makers.get('instrument-ring')!({ renderer, config, seed: 1 } as unknown as PartContext);
      drawAll(drawer, frame);
      const [x, y, z] = ring.at.position;
      expect(dressed[0].at, at).toEqual([x + aside, y, z]);
      // As seen: the hoop's outline, left to right, about the box's middle column, within 1 CSS px; on the box's middle it stood
      // further off than that, toward its near side.
      const body = ringBody(ring.box), hoop = RING.sides * RING.tubeSides;
      const outline = (east: number) => {
        let left = Infinity, right = -Infinity;
        for (let v = 0; v < hoop; v += 1) {
          const seen = seenBy(frame.camera, frame.format, [x + east + body.positions[3 * v], y + body.positions[3 * v + 1], z + body.positions[3 * v + 2]]);
          left = Math.min(left, seen.x); right = Math.max(right, seen.x);
        }
        return (left + right) / 2;
      };
      const middle = seenBy(frame.camera, frame.format, [x, y, z]).x;
      expect(Math.abs(outline(aside) - middle), at).toBeLessThan(1);
      expect(outline(0) - middle, at).toBeGreaterThan(1);
    }
  });

  it('the marks\' own drawer stands as it stood but for its lights: registered for the marks, the rod\'s dress by a mark\'s width and the lights\' own colour', () => {
    dressed.length = 0;
    const drawer = makers.get('pressure-ticks')!({ renderer, config, seed: 1 } as unknown as PartContext);
    const frame = staged('/pressure', 'desktop'), marks = frame.objects.filter((object) => object.part === 'pressure-ticks');
    for (const name of GLASS_PASSES) drawer.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects: marks, camera: {} as never } as PartPass);
    expect(dressed.length).toBe(1);
    const { arrival, ...words } = dressed[0].options as { arrival: { radiusM: number } };
    // RESTATED Dec 12, 2026 by the small things' builder: the marks now carry points of light of their own (src/world/small/ticklights.ts), so their dress is the rod's
    // with one more word, `inner`, the lights' own colour (TICK_LIGHTS.rgb). Before: `{ ...rodDress(marks[0].box[0] / 2), arrival: undefined }`.
    expect(words).toEqual({ ...rodDress(marks[0].box[0] / 2), inner: { own: TICK_LIGHTS.rgb }, arrival: undefined });
    expect(arrival.radiusM).toBeGreaterThan(0);
  });
});
