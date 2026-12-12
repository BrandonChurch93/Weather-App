// I21 BLIZZARD'S FLAKES RIDE THEIR RIBBONS (kit/spec/MOTION.md, the icons' table, I21: "`ribbons`, 8 passes per loop. The 3 flakes ride the ribbons from tail to curl, turning as they go"; small:
// "Light runs along the ribbons"; the lead's 5:35 PM MT, Dec 11, 2026 logged "flakes on ribbons" for the round after the 18 were built). Until Dec 12, 2026 the three flakes of the week row's and
// Today's Blizzard stood still. Held here: a flake's own ride (nothing at the tail, whole at the picture's place, nothing at its end, rolling as it goes, no step between two frames of the live
// page; eight rides a loop, the flakes a third of a ride apart; still at the small scale and under reduced motion); the mesh names its three flakes where the picture has them; and on a real frame
// of This Week (`stageFrame`) with a dress that only writes down its draws: the flakes are one draw with a place for each that carries the picture's flake to where the ride has it, and time
// makes no dress.
import { Vector3, type Matrix4, type WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Draw = { n: number; pieces: number; places: Matrix4[] | null };
const draws: Draw[] = [];
let made = 0;
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: (_renderer: unknown, mesh: { positions: ArrayLike<number>; piece?: ArrayLike<number> }) => {
      made += 1;
      const pieces = mesh.piece ? 1 + Math.max(...Array.from(mesh.piece)) : 0;
      return { draw: (_pass: unknown, _at: Matrix4, places?: Matrix4[]) => { draws.push({ n: mesh.positions.length, pieces, places: places ? places.slice(0, pieces).map((place) => place.clone()) : null }); return true; }, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers: () => false, dispose() {} };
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
import { blizzardFlakesMesh } from '../src/world/family/geometry';
import { createIconsDrawer } from '../src/world/family/index';
import { flakeRide } from '../src/world/family/motion';
import { BLIZZARD } from '../src/world/family/settings';
import { MOTION } from '../src/world/shared/motion';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const renderer = {} as unknown as WebGLRenderer;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
const R = BLIZZARD.ride, COUNT = BLIZZARD.flakes.length, RIDE = 1 / R.perLoop;
/** The share of its ride at which flake `n` is at the picture's place. */
const atPicture = (n: number): number => {
  const [px] = BLIZZARD.flakes[n], { from, to } = BLIZZARD.ribbons.ribbons[n];
  return px > to[0] ? R.lineShare + (1 - R.lineShare) / (1 + R.past) : (px - from[0]) / (to[0] - from[0]);
};
/** The share of the loop at which flake `n` is `s` of the way through a ride. */
const when = (n: number, s: number): number => (s + n / COUNT) * RIDE;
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
const flakesOf = (rows: Draw[]) => rows.filter((row) => row.pieces === COUNT && row.places);

beforeEach(() => { draws.length = 0; made = 0; });

describe('I21\'s flakes ride their ribbons: a flake\'s own ride', () => {
  it('is nothing at its ribbon\'s tail, whole at the picture\'s place, and nothing again at the ride\'s end', () => {
    for (let n = 0; n < COUNT; n += 1) {
      const [px, py] = BLIZZARD.flakes[n], { from, to } = BLIZZARD.ribbons.ribbons[n], start = flakeRide(n, when(n, 0), false, false);
      expect(start.size).toBe(0);
      expect(start.x).toBeCloseTo(from[0], 9);
      if (px > to[0]) expect(start.y).toBeCloseTo(from[1], 9);
      const there = flakeRide(n, when(n, atPicture(n)), false, false);
      expect(there.x).toBeCloseTo(px, 9);
      expect(there.y).toBeCloseTo(py, 9);
      expect(there.size).toBeCloseTo(1, 9);
      expect(flakeRide(n, when(n, 1 - 1e-9), false, false).size).toBeLessThan(1e-9);
      // It goes rightward all the way, and a flake the picture has beyond its curl ends past its place.
      let last = start.x;
      for (let k = 1; k < 200; k += 1) { const now = flakeRide(n, when(n, k / 200), false, false); expect(now.x).toBeGreaterThan(last); last = now.x; }
      if (px > to[0]) expect(last).toBeGreaterThan(px);
    }
  });

  it('comes eight times a loop (the ribbons\' passes), the flakes a third of a ride apart, rolling clockwise half a turn a ride; the loop\'s end is its start', () => {
    expect(R.perLoop).toBe(8);
    expect(Number.isInteger(R.perLoop)).toBe(true);
    expect(R.turns).toBe(0.5);
    for (let n = 0; n < COUNT; n += 1) {
      const end = flakeRide(n, 1, false, false), first = flakeRide(n, 0, false, false);
      for (const key of ['x', 'y', 'turn', 'size'] as const) expect(end[key]).toBeCloseTo(first[key], 9);
      let starts = 0, last = flakeRide(n, 0, false, false);
      for (let k = 1; k <= 4000; k += 1) { const now = flakeRide(n, k / 4000, false, false); if (now.x < last.x - 0.1) starts += 1; last = now; }
      expect(starts).toBe(R.perLoop);
      const mid = flakeRide(n, when(n, 0.5), false, false);
      expect(mid.turn).toBeCloseTo(-Math.PI * 2 * R.turns * 0.5, 9);
    }
    // Never all three out of sight at once, and never all three whole in one place.
    for (let k = 0; k < 400; k += 1) expect(Math.max(...[0, 1, 2].map((n) => flakeRide(n, k / 400, false, false).size))).toBeGreaterThan(0.9);
  });

  it('never steps between two frames of the live page: where a flake shows, it moves and grows by a small share; where it leaps back to the tail it is all but nothing', () => {
    const frames = MOTION.loopBars * MOTION.beatsPerBar * 60;
    for (let n = 0; n < COUNT; n += 1) {
      let last = flakeRide(n, 0, false, false), far = 0, grown = 0;
      for (let k = 1; k <= frames; k += 1) {
        const now = flakeRide(n, k / frames, false, false), step = Math.hypot(now.x - last.x, now.y - last.y);
        if (step > 0.1) { expect(Math.max(now.size, last.size)).toBeLessThan(0.08); } else { far = Math.max(far, step); grown = Math.max(grown, Math.abs(now.size - last.size)); }
        last = now;
      }
      expect(far).toBeLessThan(0.03);
      expect(grown).toBeLessThan(0.3);
    }
  });

  it('at the small scale and under reduced motion every flake stands whole and unturned where the picture has it', () => {
    for (const [small, reduced] of [[true, false], [false, true], [true, true]] as const) for (let n = 0; n < COUNT; n += 1) for (const loop of [0, 0.13, 0.5, 0.97]) {
      expect(flakeRide(n, loop, small, reduced)).toEqual({ x: BLIZZARD.flakes[n][0], y: BLIZZARD.flakes[n][1], turn: 0, size: 1 });
    }
  });
});

describe('I21\'s flakes ride their ribbons: the mesh and the draw', () => {
  it('the mesh names its three flakes, each where the picture has it', () => {
    const SPAN = 0.05;
    for (const scale of ['medium', 'small'] as const) {
      const mesh = blizzardFlakesMesh(SPAN, scale);
      expect(mesh.piece).toBeDefined();
      for (let n = 0; n < COUNT; n += 1) {
        let lowX = Infinity, highX = -Infinity, lowY = Infinity, highY = -Infinity;
        for (let v = 0; v < mesh.piece!.length; v += 1) if (mesh.piece![v] === n) { const x = mesh.positions[3 * v], y = mesh.positions[3 * v + 1]; lowX = Math.min(lowX, x); highX = Math.max(highX, x); lowY = Math.min(lowY, y); highY = Math.max(highY, y); }
        expect((lowX + highX) / 2 / SPAN).toBeCloseTo(BLIZZARD.flakes[n][0], 2);
        expect((lowY + highY) / 2 / SPAN).toBeCloseTo(BLIZZARD.flakes[n][1], 2);
      }
    }
  });

  it('on This Week the flakes are one draw an icon as before, with a place for each that carries the picture\'s flake to where the ride has it; time makes no dress', () => {
    const still = drawn(drawer(), week('I21', 0.3, true));
    const one = drawer(), before = made, rest = drawn(one, week('I21', 0)), after = made;
    expect(after).toBeGreaterThan(before);
    for (const loop of [0.07, 0.31, 0.52, 0.88]) {
      const rows = drawn(one, week('I21', loop)), flakes = flakesOf(rows);
      expect(rows).toHaveLength(rest.length);
      expect(rows).toHaveLength(still.length);
      expect(flakes.length).toBeGreaterThan(0);
      for (const row of flakes) {
        // The span: read off a flake's own size in the mesh is not needed; the place of a whole flake moves the picture's point by the ride's shift in metres, so the span is their ratio.
        row.places!.forEach((place, n) => {
          const ride = flakeRide(n, loop, false, false);
          if (ride.size <= 0) { expect(Math.abs(place.elements[0])).toBe(0); return; }
          expect(Math.hypot(place.elements[0], place.elements[1])).toBeCloseTo(ride.size, 9);
          expect(Math.atan2(place.elements[1], place.elements[0])).toBeCloseTo(Math.atan2(Math.sin(ride.turn), Math.cos(ride.turn)), 9);
        });
        // One span serves the three: the picture's own point of each flake lands where its ride has it.
        const spans = row.places!.map((place, n) => {
          const ride = flakeRide(n, loop, false, false), [px, py] = BLIZZARD.flakes[n];
          if (ride.size <= 0) return null;
          // place * (P * span) = ride * span, for the span that solves it across.
          const c = place.elements[0], s = place.elements[4], tx = place.elements[12];
          return tx / (ride.x - c * px - s * py);
        }).filter((span): span is number => span !== null && Number.isFinite(span));
        expect(spans.length).toBeGreaterThan(0);
        for (const span of spans) expect(span).toBeCloseTo(spans[0], 6);
        expect(spans[0]).toBeGreaterThan(0);
        row.places!.forEach((place, n) => {
          const ride = flakeRide(n, loop, false, false), [px, py] = BLIZZARD.flakes[n];
          if (ride.size <= 0) return;
          const point = new Vector3(px * spans[0], py * spans[0], 0).applyMatrix4(place);
          expect(point.x / spans[0]).toBeCloseTo(ride.x, 6);
          expect(point.y / spans[0]).toBeCloseTo(ride.y, 6);
          expect(point.z).toBeCloseTo(0, 9);
        });
      }
    }
    expect(made).toBe(after);
  });

  it('under reduced motion the flakes are drawn where the picture has them (a place that moves nothing); a row with no I21 carries no flake', () => {
    const rows = flakesOf(drawn(drawer(), week('I21', 0.4, true)));
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) for (const place of row.places!) expect(Array.from(place.elements)).toEqual([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    const other = drawn(drawer(), week('I20', 0.4));
    for (const row of other) if (row.places && row.pieces === COUNT) for (const place of row.places) expect(place.elements[0]).toBeGreaterThan(0);
  });
});
