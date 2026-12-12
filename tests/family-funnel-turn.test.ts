// I33 TORNADO'S FUNNEL TURNS (kit/spec/MOTION.md, the icons' table, `funnel`: "The ribbed glass funnel turns about its own axis as one rigid piece, one full turn per bar (start), and tilts ±3
// degrees about its top, once per loop"; "2 turns per loop"; small: "The funnel turns"; reduced motion: "1 turn per loop, no tilt"). Until Dec 12, 2026 the funnel of the week row's and Today's
// Tornado stood still, its lean cut into its mesh (turned so, its point would have swung round). Held here: the turn and the lean by their numbers; the mesh upright about its own line; and on a
// real frame of This Week (`stageFrame`) with a dress that only writes down its draws: the funnel's one draw is leaned about its mouth and turned about its own line, its mouth's middle never
// moves, its point stands `bend` of the span to the left at the loop's start, and time makes no dress.
import { Matrix4, Vector3, type WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Draw = { n: number; at: Matrix4 };
const draws: Draw[] = [];
let made = 0;
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: (_renderer: unknown, mesh: { positions: ArrayLike<number> }) => {
      made += 1;
      return { draw: (_pass: unknown, at: Matrix4) => { draws.push({ n: mesh.positions.length, at: at.clone() }); return true; }, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers: () => false, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { funnelMesh } from '../src/world/family/geometry';
import { createIconsDrawer, iconPieces } from '../src/world/family/index';
import { funnelLean, funnelTurn } from '../src/world/family/motion';
import { GUEST_MOVES, TORNADO } from '../src/world/family/settings';
import { MOTION } from '../src/world/shared/motion';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const renderer = {} as unknown as WebGLRenderer;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
const F = GUEST_MOVES.funnel, TURN = 2 * Math.PI, REST = Math.asin(TORNADO.bend / TORNADO.tall);
/** This Week at rest, every icon of its row given `code`, at `loop` of the motion's loop. */
function week(code: string, loop: number, reducedMotion = false, layout: Layout = 'desktop'): WorldFrame {
  const address = parseAddress('/week', config);
  const frame = stageFrame({ address, format: formatOf(layout), motionBars: loop * MOTION.loopBars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
  return { ...frame, reducedMotion, events: [], objects: frame.objects.map((object) => (object.part !== 'small-icons' ? object : { ...object, values: { ...object.values, code } })) } as WorldFrame;
}
/** The glass pass's draws of one frame of the row. */
function drawn(one: ReturnType<typeof createIconsDrawer>, frame: WorldFrame): Draw[] {
  const objects = frame.objects.filter((object) => object.part === 'small-icons');
  let out: Draw[] = [];
  for (const name of GLASS_PASSES) {
    draws.length = 0;
    one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
    if (name === 'glass') out = draws.slice();
  }
  return out;
}
const drawer = () => createIconsDrawer({ renderer, config } as unknown as Parameters<typeof createIconsDrawer>[0]);
/** The lowest and highest of a mesh, and how far its corners lie from its own line. */
const reach = (positions: ArrayLike<number>) => { let low = Infinity, high = -Infinity, far = 0; for (let v = 0; v < positions.length; v += 3) { low = Math.min(low, positions[v + 1]); high = Math.max(high, positions[v + 1]); far = Math.max(far, Math.hypot(positions[v], positions[v + 2])); } return { low, high, far }; };

beforeEach(() => { draws.length = 0; made = 0; });

describe('I33\'s funnel turns: the numbers', () => {
  it('two whole turns a loop, counter-clockwise seen from above; one under reduced motion; the loop\'s end is its start', () => {
    expect(F.turnsPerLoop).toBe(2);
    expect(F.turnsPerLoop * (MOTION.beatsPerBar / (MOTION.loopBars * MOTION.beatsPerBar))).toBe(1 / MOTION.loopBars * 2);
    expect(F.reducedTurns).toBe(1);
    expect(funnelTurn(0, false)).toBe(0);
    expect(funnelTurn(1, false)).toBeCloseTo(TURN * 2, 12);
    expect(funnelTurn(0.25, false)).toBeCloseTo(Math.PI, 12);
    expect(funnelTurn(1, true)).toBeCloseTo(TURN, 12);
    // Counter-clockwise seen from above: a corner on the right goes away from the eye first.
    const corner = new Vector3(1, 0, 0).applyMatrix4(new Matrix4().makeRotationY(funnelTurn(0.01, false)));
    expect(corner.z).toBeLessThan(0);
    // Between two frames of the live page it turns by a small share of a turn.
    const frames = MOTION.loopBars * MOTION.beatsPerBar * 60;
    expect(funnelTurn(1 / frames, false) / TURN).toBeLessThan(0.01);
  });

  it('the lean draws the point `bend` of the span to the left; it tilts 3 degrees either way about that once a loop, and not at all under reduced motion', () => {
    expect(funnelLean(0, false)).toBeCloseTo(-REST, 12);
    expect(-TORNADO.tall * Math.sin(-funnelLean(0, false))).toBeCloseTo(-TORNADO.bend, 12);
    expect(F.tiltDeg).toBe(3);
    expect(F.tiltsPerLoop).toBe(1);
    let most = -Infinity, least = Infinity;
    for (let k = 0; k <= 400; k += 1) { const lean = -funnelLean(k / 400, false); most = Math.max(most, lean); least = Math.min(least, lean); expect(funnelLean(k / 400, true)).toBe(-REST); }
    expect(((most - REST) * 180) / Math.PI).toBeCloseTo(3, 6);
    expect(((REST - least) * 180) / Math.PI).toBeCloseTo(3, 6);
    expect(least).toBeGreaterThan(0);
    expect(funnelLean(1, false)).toBeCloseTo(funnelLean(0, false), 12);
  });

  it('the mesh stands upright about its own line: its point and its mouth\'s middle on the line, no corner farther from it than the mouth and its ridge', () => {
    const SPAN = 0.05;
    for (const scale of ['medium', 'small'] as const) {
      const mesh = funnelMesh(SPAN, scale), P = mesh.positions, r = reach(P);
      expect(r.low / SPAN).toBeCloseTo(TORNADO.top - TORNADO.tall, 5);
      for (let v = 0; v < P.length; v += 3) if (P[v + 1] === r.low || P[v + 1] === r.high) { expect(P[v]).toBeCloseTo(0, 9); expect(P[v + 2]).toBeCloseTo(0, 9); }
      expect(r.far / SPAN).toBeLessThanOrEqual(TORNADO.mouth * (1 + TORNADO.step) + 1e-6);
      // As far to the left as to the right, as near as its one ridge leaves it.
      let left = 0, right = 0;
      for (let v = 0; v < P.length; v += 3) { left = Math.min(left, P[v]); right = Math.max(right, P[v]); }
      expect(Math.abs(left + right) / SPAN).toBeLessThan(TORNADO.mouth * TORNADO.step);
    }
  });
});

describe('I33\'s funnel turns: the draw', () => {
  it('on This Week the funnel\'s one draw is leaned about its mouth and turned about its own line; the mouth\'s middle never moves; time makes no dress', () => {
    const one = drawer(), still = drawer(), rest = drawn(one, week('I33', 0));
    drawn(still, week('I33', 0, true));
    const after = made;
    expect(after).toBeGreaterThan(0);
    const count = iconPieces('I33', 0.05, 'medium', 'one').find((piece) => piece.name === 'funnel')!.mesh.positions.length;
    const funnels = (rows: Draw[]) => rows.filter((row) => row.n === count);
    const first = funnels(rest);
    expect(first.length).toBeGreaterThan(0);
    for (const loop of [0, 0.07, 0.25, 0.4, 0.75, 0.93]) for (const reduced of [false, true]) {
      const rows = drawn(reduced ? still : one, week('I33', loop, reduced)), now = funnels(rows);
      expect(rows).toHaveLength(rest.length);
      expect(now).toHaveLength(first.length);
      now.forEach((row, k) => {
        const e = row.at.elements, size = Math.hypot(e[0], e[1], e[2]);
        expect(size).toBeGreaterThan(0);
        // Its turning part: the lean about the line toward the eye times the turn about its own line, at one size.
        const want = new Matrix4().makeRotationZ(funnelLean(loop, reduced)).multiply(new Matrix4().makeRotationY(funnelTurn(loop, reduced))).elements;
        for (const i of [0, 1, 2, 4, 5, 6, 8, 9, 10]) expect(e[i] / size).toBeCloseTo(want[i], 9);
        // The span, by the point's distance under the mouth's middle; the mouth's middle stands where it stood at the loop's start.
        const was = first[k].at, sizeWas = Math.hypot(was.elements[0], was.elements[1], was.elements[2]);
        expect(size).toBeCloseTo(sizeWas, 9);
        // A point of the funnel's own line: the same shift from the mouth's middle along the leaned line at any turn.
        const line = (m: Matrix4, y: number) => new Vector3(0, y, 0).applyMatrix4(m);
        const a = line(row.at, 0), b = line(row.at, -1), lean = funnelLean(loop, reduced);
        expect(b.x - a.x).toBeCloseTo(size * Math.sin(lean), 9);
        expect(b.y - a.y).toBeCloseTo(-size * Math.cos(lean), 9);
        expect(b.z - a.z).toBeCloseTo(0, 9);
      });
    }
    // The mouth's middle is the pivot: there is a height on the funnel's line that no lean and no turn moves, and it is the mouth's (`top`), above the point by `tall` of the span.
    // (The plate under the icon rides the swell, so heights are told from the icon's cloud, the draw after the funnel's, which rides it too.)
    const withCloud = (rows: Draw[]) => rows.flatMap((row, i) => (row.n === count ? [{ at: row.at, cloudY: rows[i + 1].at.elements[13] }] : []));
    const start = withCloud(rest), tilted = withCloud(drawn(one, week('I33', 0.25))), other = withCloud(drawn(one, week('I33', 0.75)));
    start.forEach((row, k) => {
      // Solve for the height h on the line where the three frames agree across: x(h) = e[12] + e[4] * h.
      const e0 = row.at.elements, e1 = other[k].at.elements, h = (e1[12] - e0[12]) / (e0[4] - e1[4]);
      expect(Number.isFinite(h)).toBe(true);
      const p0 = new Vector3(0, h, 0).applyMatrix4(row.at), p1 = new Vector3(0, h, 0).applyMatrix4(other[k].at), p2 = new Vector3(0, h, 0).applyMatrix4(tilted[k].at);
      for (const [p, cloudY] of [[p1, other[k].cloudY], [p2, tilted[k].cloudY]] as const) {
        expect(p.x).toBeCloseTo(p0.x, 9);
        expect(p.z).toBeCloseTo(p0.z, 9);
        expect(p.y - cloudY).toBeCloseTo(p0.y - row.cloudY, 9);
      }
      // The span from that height (`top` of the span): the point then stands `bend` of the span left of the mouth's middle at the loop's start.
      const span = h / TORNADO.top, point = new Vector3(0, (TORNADO.top - TORNADO.tall) * span, 0).applyMatrix4(row.at);
      expect(span).toBeGreaterThan(0);
      expect((point.x - p0.x) / span).toBeCloseTo(-TORNADO.bend, 6);
    });
    expect(made).toBe(after);
  });
});
