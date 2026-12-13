// The stage's bodies that are rods of their staged boxes (the lead's rulings of Dec 7, 2026, 10:36 and 10:51 AM MT): This
// Week's pillars, Pressure's needle, Wind's arrow, and the instrument ring's marks on Wind and on Pressure. Held here: each part has a built drawer and a built row;
// the stage asks for a narrowing rod by one value; the narrowing rod is a closed mesh that looks outward and stands inside
// its box; the ring's marks are ONE set on the two screens and ONE mesh, each a plain bar from one end of its staged box to the other.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { ARROW_HEAD_TIP_SHARE, NEEDLE_TIP_SHARE, TICK_LENGTH_SHARE, TICK_LONG_EVERY, TICK_LONG_SHARE, TICK_RADIUS_SHARE, TICK_STEP_DEG, TICK_THICK_SHARE } from '../src/scenes/instruments.settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { PILLAR_TOP_ROUND_SHARE } from '../src/scenes/week/settings';
import { builtParts } from '../src/world';
import type { GlassMesh } from '../src/world/glass/dress';
import { rodBody, rodKey } from '../src/world/stage';
import { marksMesh, rodMesh, taperMesh, triangles } from '../src/world/stage/geometry';
import { ROD } from '../src/world/stage/settings';

const config = loadConfig();
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;

function staged(route: string, layout: (typeof LAYOUTS)[number], part: string): WorldObject[] {
  const address = parseAddress(`${route}?mode=capture`, config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null };
  return stageFrame({ address, format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config }).objects.filter((object) => object.part === part);
}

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

describe('the rods: their parts', () => {
  it('each has a built drawer, and its row says built and names the drawer\'s file', () => {
    const rows = (JSON.parse(readFileSync(join(__dirname, '..', 'parts/PARTS.json'), 'utf8')) as { parts: { name: string; state: string; file: string }[] }).parts;
    expect(ROD.parts).toEqual(['pillars', 'pressure-needle', 'wind-arrow', 'pressure-ticks']);
    for (const part of ROD.parts) {
      expect(builtParts(), part).toContain(part);
      const row = rows.find((one) => one.name === part);
      expect(row?.state, part).toBe('built');
      expect(row?.file, part).toBe('src/world/stage/index.ts');
    }
  });

  it('the stage asks for a narrowing rod by `values.tip` alone: the needle and the arrow\'s head hand it, the pillars and the shaft none', () => {
    for (const layout of LAYOUTS) {
      const needle = staged('/pressure', layout, 'pressure-needle');
      expect(needle.map((object) => object.values[ROD.tipValue]), layout).toEqual([NEEDLE_TIP_SHARE]);
      const arrow = staged('/wind', layout, 'wind-arrow');
      expect(arrow.map((object) => [object.id, object.values[ROD.tipValue]]), layout).toEqual([['wind.arrow', undefined], ['wind.arrow.head', ARROW_HEAD_TIP_SHARE]]);
      const pillars = staged('/week', layout, 'pillars');
      expect(pillars.length, layout).toBe(7);
      for (const pillar of pillars) {
        expect(pillar.values[ROD.tipValue]).toBeUndefined();
        expect(pillar.values[ROD.roundValue]).toBe(PILLAR_TOP_ROUND_SHARE);
      }
      for (const object of [...needle, ...arrow]) expect(object.values[ROD.roundValue]).toBeUndefined();
    }
  });

  it('a box with a tip is kept apart from the same box without one', () => {
    const box = [0.02, 0.2, 0.02] as const;
    expect(rodKey({ box, values: { tip: 0 } })).not.toBe(rodKey({ box, values: {} }));
    expect(rodKey({ box, values: { tip: 0 } })).not.toBe(rodKey({ box, values: { tip: 0.2 } }));
    expect(rodKey({ box, values: { round: 1 } })).not.toBe(rodKey({ box, values: {} }));
  });
});

describe('the rods: their bodies', () => {
  it('a pillar is the rod with no marks under a whole dome, as wide and as tall as its box, on every size and at every shape', () => {
    expect(PILLAR_TOP_ROUND_SHARE).toBe(1);
    for (const layout of LAYOUTS) {
      for (const pillar of staged('/week', layout, 'pillars')) {
        for (const shape of [ROD, ROD.less.fewer, ROD.less.fewest]) {
          const mesh = rodBody(pillar, shape), P = mesh.positions, radius = pillar.box[0] / 2, top = pillar.box[1] / 2;
          expect(mesh.positions).toEqual(rodMesh(radius, pillar.box[1], [], shape, 1).positions);
          const volume = closedOutward(mesh);
          let low = Infinity, high = -Infinity, widest = 0;
          for (let v = 0; v < P.length; v += 3) {
            const r = Math.hypot(P[v], P[v + 2]), over = P[v + 1] - (top - radius);
            low = Math.min(low, P[v + 1]); high = Math.max(high, P[v + 1]); widest = Math.max(widest, r);
            // The dome: over the straight rod every point lies on the ball of the rod's own radius.
            if (over > 1e-7) expect(Math.hypot(r, over)).toBeCloseTo(radius, 6);
          }
          expect(low).toBeCloseTo(-top, 6);
          expect(high).toBeCloseTo(top, 6);
          expect(widest).toBeCloseTo(radius, 6);
          // Less than the plain rod of the box by what the dome leaves out, within the faces' flatness.
          const plain = Math.PI * radius * radius * pillar.box[1], dome = (Math.PI * radius ** 3) / 3;
          expect(volume).toBeGreaterThan((plain - dome) * 0.93);
          expect(volume).toBeLessThan(plain - dome);
        }
      }
    }
  });

  it('the counts: a pillar whole, fewer and fewest', () => {
    expect([ROD, ROD.less.fewer, ROD.less.fewest].map((shape) => triangles(rodMesh(0.05, 0.4, [], shape, 1)))).toEqual([1680, 624, 288]); // restated Dec 13, 2026: [880, 336, 160] before the dome was cut by its size (tests/stage-pillar-dome.test.ts)
  });

  it('the narrowing rod is one closed mesh that looks outward, its foot as wide as its box and its top `tip` of that', () => {
    const radius = 0.01, height = 0.2;
    for (const tip of [0, 0.2, 1]) {
      for (const sides of [ROD.sides, ROD.less.fewer.sides, ROD.less.fewest.sides]) {
        const mesh = taperMesh(radius, height, tip, sides), P = mesh.positions;
        const volume = closedOutward(mesh);
        let low = Infinity, high = -Infinity, widest = 0, top = 0;
        for (let v = 0; v < P.length; v += 3) {
          const r = Math.hypot(P[v], P[v + 2]);
          low = Math.min(low, P[v + 1]); high = Math.max(high, P[v + 1]); widest = Math.max(widest, r);
          if (P[v + 1] > height / 2 - 1e-7) top = Math.max(top, r);
        }
        expect(low).toBeCloseTo(-height / 2, 6);
        expect(high).toBeCloseTo(height / 2, 6);
        expect(widest).toBeCloseTo(radius, 6);
        expect(top).toBeCloseTo(radius * tip, 6);
        // Between a cone's volume and a plain rod's.
        expect(volume).toBeGreaterThan((Math.PI * radius * radius * height) / 3 * 0.9);
        expect(volume).toBeLessThanOrEqual(Math.PI * radius * radius * height);
        expect(mesh.radius).toBe(radius);
      }
    }
  });

  it('a staged box with a tip is the narrowing rod, and one without is the rod', () => {
    for (const layout of LAYOUTS) {
      const [needle] = staged('/pressure', layout, 'pressure-needle');
      expect(rodBody(needle, ROD).positions).toEqual(taperMesh(needle.box[0] / 2, needle.box[1], NEEDLE_TIP_SHARE, ROD.sides).positions);
      const [shaft, head] = staged('/wind', layout, 'wind-arrow');
      expect(rodBody(shaft, ROD).positions).toEqual(rodMesh(shaft.box[0] / 2, shaft.box[1], []).positions);
      expect(rodBody(head, ROD).positions).toEqual(taperMesh(head.box[0] / 2, head.box[1], ARROW_HEAD_TIP_SHARE, ROD.sides).positions);
    }
  });
});

describe('the ring\'s marks, on Wind and on Pressure', () => {
  it('are 56 hair marks, one each 6 degrees but the four quarters, each fifth longer, their middles on the outline of the ring drawn smaller', () => {
    for (const layout of LAYOUTS) {
      for (const route of ['/pressure', '/wind']) {
        const marks = staged(route, layout, 'pressure-ticks'), [ring] = staged(route, layout, 'instrument-ring');
        expect(marks.length, `${route} ${layout}`).toBe(56);
        expect(marks.map((mark) => mark.values.deg)).toEqual(Array.from({ length: 60 }, (_, k) => k * TICK_STEP_DEG).filter((deg) => deg % 90 !== 0));
        for (const mark of marks) {
          const deg = mark.values.deg as number, long = (mark.values.index as number) % TICK_LONG_EVERY === 0;
          expect(mark.id).toBe(`ring.tick.${mark.values.index}`);
          expect(mark.box[1]).toBeCloseTo(ring.box[0] * (long ? TICK_LONG_SHARE : TICK_LENGTH_SHARE), 12);
          expect(mark.box[0]).toBeCloseTo(ring.box[0] * TICK_THICK_SHARE, 12);
          expect(mark.at.rotation).toEqual([0, 0, -deg]);
          // Its middle: on the ring's own outline as it is seen (its box's width across, its height up), drawn smaller by the marks' share less half the mark.
          const inset = TICK_RADIUS_SHARE - mark.box[1] / ring.box[0] / 2, spoke = (deg * Math.PI) / 180;
          // About the middle of the ring's BODY as it is drawn: aside of its box by the ring's own `asideM` (the lead's ruling of Dec 8, 2026, 4:53 PM MT, form A).
          expect(mark.at.position[0] - ring.at.position[0] - (ring.values.asideM as number)).toBeCloseTo(Math.sin(spoke) * ring.box[0] * inset, 9);
          expect(mark.at.position[1] - ring.at.position[1]).toBeCloseTo(Math.cos(spoke) * ring.box[1] * inset, 9);
          expect(mark.at.position[2]).toBe(ring.at.position[2]);
          expect(mark.values[ROD.tipValue]).toBeUndefined();
        }
      }
    }
  });

  it('stand about the body\'s own middle with Pressure\'s needle: the needle\'s foot and the marks\' middle are aside of the box by the ring\'s `asideM`; Wind\'s arrow keeps its hub', () => {
    for (const layout of LAYOUTS) {
      const [ring] = staged('/pressure', layout, 'instrument-ring'), [needle] = staged('/pressure', layout, 'pressure-needle');
      const aside = ring.values.asideM as number, turn = ((needle.values.deg as number) * Math.PI) / 180;
      expect(aside).toBeLessThanOrEqual(0);
      // The needle's foot (its middle less half its length along its own turn) is the body's middle.
      expect(needle.at.position[0] - Math.sin(turn) * needle.box[1] / 2).toBeCloseTo(ring.at.position[0] + aside, 9);
      expect(needle.at.position[1] - Math.cos(turn) * needle.box[1] / 2).toBeCloseTo(ring.at.position[1], 9);
      for (const route of ['/pressure', '/wind']) {
        const marks = staged(route, layout, 'pressure-ticks'), [hoop] = staged(route, layout, 'instrument-ring');
        const middleX = marks.reduce((sum, mark) => sum + mark.at.position[0], 0) / marks.length;
        expect(middleX, `${route} ${layout}`).toBeCloseTo(hoop.at.position[0] + (hoop.values.asideM as number), 9);
      }
    }
  });

  it('are ONE set on the two screens and the three sizes: the same names, boxes and turns, and the same places about the middle mark', () => {
    const about = (marks: WorldObject[]) => { const middle = marks[marks.length >> 1].at.position; return marks.map((mark) => [mark.id, ...mark.box, ...mark.at.rotation, ...mark.at.position.map((v, axis) => Math.round((v - middle[axis]) * 1e9))].join(' ')); };
    const first = about(staged('/pressure', 'desktop', 'pressure-ticks'));
    for (const layout of LAYOUTS) for (const route of ['/pressure', '/wind']) expect(about(staged(route, layout, 'pressure-ticks')), `${route} ${layout}`).toEqual(first);
  });

  it('are ONE closed mesh that looks outward: each mark a plain round bar of the least count, from one end of its box to the other', () => {
    const marks = staged('/pressure', 'desktop', 'pressure-ticks'), mesh = marksMesh(marks), P = mesh.positions;
    expect(triangles(mesh)).toBe(56 * 6 * ROD.markSides);
    expect(ROD.markSides).toBe(6);
    expect(closedOutward(mesh)).toBeGreaterThan(0);
    // Every point of the mesh stands inside the marks' outline at its tallest and no nearer the middle than a long mark reaches at the side, about the ring's middle.
    const [ring] = staged('/pressure', 'desktop', 'instrument-ring'), middle = marks[marks.length >> 1].at.position;
    let least = Infinity, most = 0;
    for (let v = 0; v < P.length; v += 3) { const r = Math.hypot(P[v] + middle[0] - ring.at.position[0] - (ring.values.asideM as number), P[v + 1] + middle[1] - ring.at.position[1]); least = Math.min(least, r); most = Math.max(most, r); }
    const hair = ring.box[0] * TICK_THICK_SHARE;
    expect(most).toBeLessThanOrEqual(Math.hypot(ring.box[1] * TICK_RADIUS_SHARE, hair / 2) + 1e-6);
    expect(most).toBeGreaterThan(ring.box[0] * TICK_RADIUS_SHARE);
    expect(least).toBeGreaterThan(ring.box[0] * (TICK_RADIUS_SHARE - TICK_LONG_SHARE) - 1e-6);
    expect(least).toBeLessThan(ring.box[0] * (TICK_RADIUS_SHARE - TICK_LENGTH_SHARE));
    expect(mesh.radius).toBe(hair / 2);
  });
});
