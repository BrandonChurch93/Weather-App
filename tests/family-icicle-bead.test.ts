// THE BEADS ON I24'S ICICLES (kit/spec/MOTION.md, the icons' table, `icicles`: "A bead of water runs down each clear icicle and leaves the tip as a `drip`. One icicle after another, lane period
// 2 beats"; "4 per icicle per loop"; small: "One bright bead runs down the icicles in turn"; reduced motion: "One bead per loop"). Until Dec 12, 2026 nothing ran down the icicles of the week row's
// and Today's Freezing rain. Held here: a bead's own way (nothing at its start and its end, down ever faster, off the point, no step between two frames; four a loop on each icicle, neighbours a
// fifth of the period apart; one at a time at the small scale; one a loop under reduced motion); and on a real frame of This Week (`stageFrame`) with a dress that only writes down its draws: the
// five beads are one draw with a place for each, each on its own icicle between root and point or under the point, and time makes no dress.
import type { Matrix4, WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Draw = { n: number; pieces: number; x: number; y: number; size: number; at: { x: number; y: number; z: number; size: number }[] | null };
const draws: Draw[] = [];
let made = 0;
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: (_renderer: unknown, mesh: { positions: ArrayLike<number>; piece?: ArrayLike<number> }) => {
      made += 1;
      const pieces = mesh.piece ? 1 + Math.max(...Array.from(mesh.piece)) : 0;
      return { draw: (_pass: unknown, at: Matrix4, places?: Matrix4[]) => { draws.push({ n: mesh.positions.length, pieces, x: at.elements[12], y: at.elements[13], size: at.elements[0], at: places ? places.slice(0, pieces).map((place) => ({ x: place.elements[12], y: place.elements[13], z: place.elements[14], size: place.elements[0] })) : null }); return true; }, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers: () => false, dispose() {} };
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
import { createIconsDrawer, dressOf, icicleBeadsPiece, iconPieces } from '../src/world/family/index';
import { iconIcicleBead } from '../src/world/family/motion';
import { FREEZE } from '../src/world/family/settings';
import { MOTION } from '../src/world/shared/motion';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const renderer = {} as unknown as WebGLRenderer;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
const B = FREEZE.bead, COUNT = FREEZE.icicles.length;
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
    if (name === 'glass') out = draws.map((row) => ({ ...row, at: row.at ? row.at.map((at) => ({ ...at })) : null }));
  }
  return out;
}
const drawer = () => createIconsDrawer({ renderer, config } as unknown as Parameters<typeof createIconsDrawer>[0]);
const beadsOf = (rows: Draw[]) => rows.filter((row) => row.pieces === COUNT && row.at);

beforeEach(() => { draws.length = 0; made = 0; });

describe('family-icicle-bead: a bead\'s own way', () => {
  it('is nothing at its start, whole by the named share of its run, at the point when it lets go, and nothing again at its end', () => {
    expect(iconIcicleBead(0, COUNT, 0, false, false)).toEqual({ down: B.from, fall: 0, size: 0 });
    const period = 1 / B.perLoop, whole = iconIcicleBead(0, COUNT, period * B.runShare * B.swell, false, false)!;
    expect(whole.size).toBeCloseTo(1, 9);
    const lets = iconIcicleBead(0, COUNT, period * B.runShare, false, false)!;
    expect(lets.down).toBeCloseTo(1, 9);
    expect(lets.fall).toBeCloseTo(0, 9);
    expect(lets.size).toBeCloseTo(1, 9);
    const end = iconIcicleBead(0, COUNT, period - 1e-9, false, false)!;
    expect(end.fall).toBeCloseTo(1, 6);
    expect(end.size).toBeLessThan(1e-6);
  });
  it('comes four times a loop on each icicle, each icicle a fifth of the period after its neighbour, and the loop\'s end is its start', () => {
    expect(B.perLoop).toBe(4);
    expect(MOTION.loopBars * MOTION.beatsPerBar / B.perLoop).toBe(2);
    for (let n = 0; n < COUNT; n += 1) {
      let starts = 0, last = iconIcicleBead(n, COUNT, 0, false, false)!;
      for (let k = 1; k <= 4000; k += 1) { const now = iconIcicleBead(n, COUNT, k / 4000, false, false)!; if (now.fall < last.fall - 0.5) starts += 1; last = now; }
      expect(starts).toBe(B.perLoop);
      const end = iconIcicleBead(n, COUNT, 1, false, false)!, start = iconIcicleBead(n, COUNT, 0, false, false)!;
      for (const key of ['down', 'fall', 'size'] as const) expect(end[key]).toBeCloseTo(start[key], 9);
      expect(iconIcicleBead(n, COUNT, 0.1 + n / COUNT / B.perLoop, false, false)!.down).toBeCloseTo(iconIcicleBead(0, COUNT, 0.1, false, false)!.down, 9);
    }
  });
  it('never steps between two frames of the live page: down, fall and size each move by a small share', () => {
    const step = 1 / 60 / config.motion.liveBeatSeconds / (MOTION.loopBars * MOTION.beatsPerBar);
    for (const [small, reduced] of [[false, false], [true, false], [false, true], [true, true]] as const) for (let n = 0; n < COUNT; n += 1) {
      let last = iconIcicleBead(n, COUNT, 0, small, reduced), most = 0;
      for (let loop = step; loop <= 1 + step; loop += step) {
        const now = iconIcicleBead(n, COUNT, loop, small, reduced);
        // A bead that comes or goes does so at no size.
        if (!now || !last) { expect((now ?? last)?.size ?? 0).toBeLessThan(0.12); last = now; continue; }
        if (now.fall >= last.fall && now.down >= last.down) most = Math.max(most, now.down - last.down, now.fall - last.fall, Math.abs(now.size - last.size));
        else { expect(last.size).toBeLessThan(0.12); expect(now.size).toBeLessThan(0.12); }
        last = now;
      }
      expect(most).toBeLessThan(0.12);
    }
  });
  it('at the small scale one bead is out at a time, each icicle in turn; under reduced motion one a loop: on every icicle, or at the small scale on the longest alone', () => {
    for (let k = 0; k < 200; k += 1) {
      const out = FREEZE.icicles.map((_, n) => iconIcicleBead(n, COUNT, k / 200, true, false)).map((bead, n) => (bead ? n : -1)).filter((n) => n >= 0);
      expect(out).toEqual([Math.floor((k / 200) * COUNT)]);
    }
    expect(Math.max(...FREEZE.icicles.map((one) => one[1]))).toBe(FREEZE.icicles[B.reducedIcicle][1]);
    for (let n = 0; n < COUNT; n += 1) {
      expect(iconIcicleBead(n, COUNT, 0.3, true, true) !== null).toBe(n === B.reducedIcicle);
      let starts = 0, last = iconIcicleBead(n, COUNT, 0, false, true)!;
      for (let k = 1; k <= 4000; k += 1) { const now = iconIcicleBead(n, COUNT, k / 4000, false, true)!; if (now.fall < last.fall - 0.5) starts += 1; last = now; }
      expect(starts).toBe(1);
    }
  });
});

describe('family-icicle-bead: on a frame of This Week', () => {
  it('the beads are a piece of five in the drops\' own clear glass, added by the drawer and not by the icon\'s cut', () => {
    for (const scale of ['medium', 'small'] as const) {
      const beads = icicleBeadsPiece(0.05, scale), drops = iconPieces('I12', 0.05, scale, 'one').find((piece) => piece.name === 'drops')!;
      expect(new Set(Array.from(beads.mesh.piece!)).size).toBe(COUNT);
      expect(Object.keys(dressOf(beads, scale)).sort()).toEqual(Object.keys(dressOf(drops, scale)).sort());
      expect(iconPieces('I24', 0.05, scale, 'one').map((piece) => piece.name)).toEqual(['cloud', 'icicles']);
      const xs = Array.from(beads.mesh.positions).filter((_, k) => k % 3 === 0);
      // As wide as named (a ball cut in few sides at the small scale is a little under).
      expect(Math.max(...xs) - Math.min(...xs)).toBeLessThanOrEqual(0.05 * B.across[scale] + 1e-9);
      expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(0.05 * B.across[scale] * 0.8);
    }
  });
  it('I24: one draw more an icon, a place for each icicle\'s bead: on its own icicle between root and point, or under the point by no more than the fall; time makes no dress', () => {
    const one = drawer(), first = drawn(one, week('I24', 0.03)), dresses = made;
    expect(beadsOf(first).length).toBe(7);
    expect(first.length).toBe(7 * 3);
    let seen = 0, fell = 0;
    for (let k = 0; k < 40; k += 1) {
      const loop = k / 40 + 0.003, rows = beadsOf(drawn(one, week('I24', loop)));
      expect(rows.length).toBe(7);
      rows[0].at!.forEach((at, n) => {
        const state = iconIcicleBead(n, COUNT, loop, false, false)!, [ix, long] = FREEZE.icicles[n];
        expect(at.size).toBeCloseTo(state.size, 9);
        if (state.size <= 0) return;
        seen += 1;
        // The row's first icon stands at no lean of its own in the icicles' space: across, the bead is on its icicle's line (in shares of the span the first place gives).
        const unit = Math.abs(rows[0].at![0].x !== 0 ? rows[0].at![0].x / FREEZE.icicles[0][0] : at.x / ix);
        expect(at.x / unit).toBeCloseTo(ix, 6);
        const down = (FREEZE.top - at.y / unit) / long;
        if (state.fall === 0) { expect(down).toBeGreaterThanOrEqual(B.from - 1e-6); expect(down).toBeLessThanOrEqual(1 + 1e-6); expect(at.z).toBeGreaterThan(0); }
        else { fell += 1; expect(FREEZE.top - long - at.y / unit).toBeLessThanOrEqual(B.fall + 1e-6); expect(FREEZE.top - long - at.y / unit).toBeGreaterThanOrEqual(-1e-6); }
      });
    }
    expect(seen).toBeGreaterThan(100);
    expect(fell).toBeGreaterThan(10);
    expect(made).toBe(dresses);
  });
  it('under reduced motion the beads are still drawn, one a loop on each icicle; a row with no I24 has no such draw', () => {
    const one = drawer(), rows = beadsOf(drawn(one, week('I24', 0.2, true)));
    expect(rows.length).toBe(7);
    rows[0].at!.forEach((at, n) => expect(at.size).toBeCloseTo(iconIcicleBead(n, COUNT, 0.2, false, true)!.size, 9));
    for (const code of ['I12', 'I27', 'I01']) expect(drawn(one, week(code, 0.2)).filter((row) => row.pieces === COUNT).length).toBe(0);
  });
});
